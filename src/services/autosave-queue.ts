export type SaveMode = "local" | "database";
export interface SaveState {
  status: "idle" | "pending" | "saving" | "saved" | "local" | "failed";
  error?: string;
}
interface Scheduler {
  set(callback: () => void, delay: number): ReturnType<typeof setTimeout>;
  clear(timer: ReturnType<typeof setTimeout>): void;
}
const scheduler: Scheduler = {
  set: (callback, delay) => setTimeout(callback, delay),
  clear: (timer) => clearTimeout(timer),
};
export class AutosaveQueue<T> {
  state: SaveState = { status: "idle" };
  private queued?: { value: T; version: number };
  private timer?: ReturnType<typeof setTimeout>;
  private version = 0;
  private active?: Promise<void>;
  private disposed = false;
  constructor(
    private save: (value: T) => Promise<SaveMode>,
    private notify: (state: SaveState) => void,
    private delay = 1000,
    private clock = scheduler,
  ) {}
  private emit(state: SaveState) {
    this.state = state;
    if (!this.disposed) this.notify(state);
  }
  schedule(value: T) {
    if (this.disposed) return;
    this.queued = { value, version: ++this.version };
    if (this.timer !== undefined) this.clock.clear(this.timer);
    this.emit({ status: "pending" });
    this.timer = this.clock.set(() => {
      this.timer = undefined;
      void this.run();
    }, this.delay);
  }
  activate() {
    this.disposed = false;
  }
  private async run() {
    if (this.active || !this.queued || this.disposed) return;
    const entry = this.queued;
    this.queued = undefined;
    this.emit({ status: "saving" });
    this.active = (async () => {
      try {
        const mode = await this.save(entry.value);
        if (entry.version === this.version)
          this.emit({ status: mode === "database" ? "saved" : "local" });
      } catch (error) {
        if (entry.version === this.version) {
          this.queued = entry;
          this.emit({
            status: "failed",
            error:
              error instanceof Error
                ? error.message
                : "Save failed. Your device draft remains available.",
          });
        }
      }
    })();
    await this.active;
    this.active = undefined;
    const pending = this.pending();
    if (pending && pending.version > entry.version && this.timer === undefined)
      await this.run();
  }
  private pending() {
    return this.queued;
  }
  async flush() {
    if (this.timer !== undefined) {
      this.clock.clear(this.timer);
      this.timer = undefined;
    }
    if (this.active) await this.active;
    await this.run();
  }
  dispose() {
    this.disposed = true;
    if (this.timer !== undefined) this.clock.clear(this.timer);
  }
}
