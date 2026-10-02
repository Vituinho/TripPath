import { z } from "zod";
import { cacheKey, publicCache, type CacheStore } from "./cache";
import {
  ProviderUnavailableError,
  type QuoteProvenance,
} from "./provider-contracts";
const inFlight = new Map<string, Promise<unknown>>();
function cachedProvenance<T extends { provenance: QuoteProvenance }>(
  values: T[],
  stale: boolean,
  reason?: string,
) {
  return values.map((value) => ({
    ...value,
    provenance: {
      ...value.provenance,
      source: "cached" as const,
      basis:
        value.provenance.basis ??
        (value.provenance.source === "estimated"
          ? ("estimated" as const)
          : ("live" as const)),
      stale,
      reason: reason ?? value.provenance.reason,
    },
  }));
}
export async function resolveQuotes<
  T extends { provenance: QuoteProvenance },
>(options: {
  provider: string;
  kind: string;
  input: object;
  ttl: number;
  schema: z.ZodType<T[]>;
  live?: (signal: AbortSignal) => Promise<unknown>;
  fallbackReason?: string;
  fallback: () => Promise<T[]>;
  cache?: CacheStore;
}): Promise<T[]> {
  const cache = options.cache ?? publicCache;
  const key = cacheKey(
    options.provider,
    options.kind,
    options.input as Record<string, unknown>,
  );
  const cached = await cache.get<T[]>(key);
  const valid = options.schema.safeParse(cached?.value);
  if (cached && valid.success && cached.expiresAt > Date.now())
    return cachedProvenance(valid.data, false);
  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T[]>;
  const operation = (async () => {
    let reason = options.fallbackReason ?? "not-configured";
    if (options.live) {
      try {
        const controller = new AbortController();
        let timeout: ReturnType<typeof setTimeout> | undefined;
        const values = await Promise.race([
          options.live(controller.signal),
          new Promise<never>((_, reject) => {
            timeout = setTimeout(() => {
              controller.abort();
              reject(new ProviderUnavailableError("timeout"));
            }, 5000);
          }),
        ]).finally(() => {
          if (timeout) clearTimeout(timeout);
        });
        const parsed = options.schema.parse(values);
        if (!parsed.length)
          throw new ProviderUnavailableError("invalid_response");
        const live = parsed.map((value) => ({
          ...value,
          provenance: {
            ...value.provenance,
            source: "live" as const,
            provider: options.provider,
            checkedAt: new Date().toISOString(),
          },
        }));
        await cache.set(key, live, options.ttl);
        return live;
      } catch (error) {
        reason =
          error instanceof ProviderUnavailableError
            ? error.code
            : error instanceof z.ZodError
              ? "invalid_response"
              : "network";
      }
    }
    if (cached && valid.success && options.live)
      return cachedProvenance(valid.data, true, reason);
    const fallback = options.schema
      .parse(await options.fallback())
      .map((value) => ({
        ...value,
        provenance: { ...value.provenance, reason },
      }));
    // A short failure backoff avoids repeatedly calling a failing live provider.
    await cache.set(
      key,
      fallback,
      options.live ? Math.min(options.ttl, 60_000) : options.ttl,
    );
    return fallback;
  })();
  inFlight.set(key, operation);
  try {
    return await operation;
  } finally {
    inFlight.delete(key);
  }
}
