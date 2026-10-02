import { test } from "node:test";
import assert from "node:assert/strict";
import { templateTrip } from "../src/features/trip-builder/trip-factory";
import {
  deleteTrip,
  persistTrip,
  readDraft,
  saveDraft,
  storeTrip,
} from "../src/services/trip-storage";
test("local persistence updates existing trips, survives offline saves, and clears deleted drafts", async () => {
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    key: (index) => [...data.keys()][index] ?? null,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
  const previousStorage = Object.getOwnPropertyDescriptor(
      globalThis,
      "localStorage",
    ),
    previousFetch = globalThis.fetch;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: storage,
  });
  try {
    const trip = templateTrip("spanish-sun");
    storeTrip(trip);
    storeTrip({ ...trip, name: "An updated route" });
    const saved: { id: string; name: string }[] = JSON.parse(
      storage.getItem("trippath-trips-v1") ?? "[]",
    );
    assert.equal(saved.length, 1);
    assert.equal(saved[0].name, "An updated route");
    globalThis.fetch = async () => {
      throw new TypeError("Offline");
    };
    await assert.rejects(persistTrip(trip), /Saved on this device.*offline/);
    assert.ok(storage.getItem("trippath-trips-v1")?.includes(trip.id));
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ mode: "local" }), { status: 200 });
    assert.equal(await persistTrip(trip), "local");
    saveDraft(trip);
    assert.equal(readDraft()?.id, trip.id);
    await deleteTrip(trip.id);
    assert.deepEqual(
      JSON.parse(storage.getItem("trippath-trips-v1") ?? "[]"),
      [],
    );
    assert.equal(readDraft(), undefined);
    storage.setItem("trippath-draft-v1", "broken JSON");
    assert.equal(readDraft(), undefined);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousStorage)
      Object.defineProperty(globalThis, "localStorage", previousStorage);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
