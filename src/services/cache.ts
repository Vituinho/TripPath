export const cacheTTL = {
  catalog: 3600_000,
  developmentCatalog: 30_000,
  offlineCatalog: 2592000_000,
  flights: 900_000,
  hotels: 1800_000,
  transport: 3600_000,
  exchange: 86400_000,
  places: 604800_000,
} as const;
export interface CacheEntry<T> {
  value: T;
  storedAt: number;
  expiresAt: number;
  staleUntil: number;
}
export interface CacheStore {
  get<T>(key: string): Promise<CacheEntry<T> | undefined>;
  set<T>(key: string, value: T, ttl: number, staleTTL?: number): Promise<void>;
  delete(key: string): Promise<void>;
}
export class MemoryCache implements CacheStore {
  private entries = new Map<string, CacheEntry<unknown>>();
  constructor(
    private now = () => Date.now(),
    private capacity = 1000,
  ) {}
  async get<T>(key: string) {
    const entry = this.entries.get(key);
    if (!entry || entry.staleUntil <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }
    return entry as CacheEntry<T>;
  }
  async set<T>(key: string, value: T, ttl: number, staleTTL = ttl * 3) {
    if (!this.entries.has(key) && this.entries.size >= this.capacity)
      this.entries.delete(this.entries.keys().next().value!);
    const now = this.now();
    this.entries.set(key, {
      value,
      storedAt: now,
      expiresAt: now + ttl,
      staleUntil: now + ttl + staleTTL,
    });
  }
  async delete(key: string) {
    this.entries.delete(key);
  }
}
export const publicCache: CacheStore = new MemoryCache();
// Only anonymous public searches belong here; never use this store for saved trips.
export function cacheKey(
  provider: string,
  kind: string,
  params: Record<string, unknown>,
) {
  return `${provider}:${kind}:${JSON.stringify(
    Object.keys(params)
      .sort()
      .map((key) => [key, params[key]]),
  )}`;
}
