import { test } from "node:test";
import assert from "node:assert/strict";
import { AutosaveQueue, type SaveState } from "../src/services/autosave-queue";
test("autosave coalesces edits, serializes writes and retries failed saves", async () => {
  const callbacks = new Map<ReturnType<typeof setTimeout>, () => void>();
  let sequence = 0;
  const clock = {
    set: (callback: () => void) => {
      const id = ++sequence as unknown as ReturnType<typeof setTimeout>;
      callbacks.set(id, callback);
      return id;
    },
    clear: (id: ReturnType<typeof setTimeout>) => {
      callbacks.delete(id);
    },
  };
  const saved: number[] = [],
    states: SaveState[] = [];
  let release: (() => void) | undefined,
    fail = false,
    active = 0,
    maxActive = 0;
  const queue = new AutosaveQueue<number>(
    async (value) => {
      active++;
      maxActive = Math.max(maxActive, active);
      if (value === 3)
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      active--;
      if (fail) throw new Error("offline");
      saved.push(value);
      return "database";
    },
    (state) => states.push(state),
    1000,
    clock,
  );
  queue.schedule(1);
  queue.schedule(2);
  queue.schedule(3);
  assert.equal(callbacks.size, 1);
  const first = queue.flush();
  queue.schedule(4);
  queue.schedule(5);
  assert.deepEqual(saved, []);
  release!();
  await first;
  await queue.flush();
  assert.deepEqual(saved, [3, 5]);
  assert.equal(maxActive, 1);
  assert.equal(queue.state.status, "saved");
  fail = true;
  queue.schedule(6);
  await queue.flush();
  assert.equal(queue.state.status, "failed");
  fail = false;
  await queue.flush();
  assert.deepEqual(saved, [3, 5, 6]);
  assert.equal(queue.state.status, "saved");
  assert.ok(states.some((state) => state.status === "saving"));
  queue.dispose();
});
