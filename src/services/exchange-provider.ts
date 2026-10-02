import { z } from "zod";
import {
  currencies,
  estimatedExchange,
  type ExchangeSnapshot,
  type Currency,
} from "@/lib/currency";
import { publicCache, cacheTTL, cacheKey, type CacheStore } from "./cache";
export interface ExchangeRateProvider {
  id: string;
  rates(): Promise<ExchangeSnapshot>;
}
const rateRowsSchema = z.array(
  z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    base: z.literal("BRL"),
    quote: z.enum(currencies),
    rate: z.number().finite().positive(),
  }),
);
export class FrankfurterExchangeProvider implements ExchangeRateProvider {
  id = "Frankfurter";
  constructor(private request: typeof fetch = fetch) {}
  async rates(): Promise<ExchangeSnapshot> {
    const quotes = currencies
      .filter((currency) => currency !== "BRL")
      .join(",");
    const response = await this.request(
      `https://api.frankfurter.dev/v2/rates?base=BRL&quotes=${quotes}`,
      {
        signal: AbortSignal.timeout(3500),
        cache: "no-store",
        headers: { Accept: "application/json" },
      },
    );
    if (!response.ok)
      throw new Error(
        response.status === 429
          ? "Exchange provider rate limited"
          : `Exchange provider unavailable (${response.status})`,
      );
    const rows = rateRowsSchema.parse(await response.json());
    const rates = { BRL: 1 } as ExchangeSnapshot["rates"];
    rows.forEach((row) => {
      rates[row.quote] = row.rate;
    });
    if (
      currencies.some(
        (currency) => !Number.isFinite(rates[currency]) || rates[currency] <= 0,
      )
    )
      throw new Error("Incomplete exchange rate response");
    return {
      base: "BRL",
      rates,
      source: "live",
      provider: this.id,
      updatedAt: rows.map((row) => row.date).sort()[0],
      checkedAt: new Date().toISOString(),
    };
  }
}
const inflight = new Map<string, Promise<ExchangeSnapshot>>();
export async function getExchangeRates(
  provider: ExchangeRateProvider = new FrankfurterExchangeProvider(),
  cache: CacheStore = publicCache,
): Promise<ExchangeSnapshot> {
  const key = cacheKey(provider.id, "exchange", {
    base: "BRL",
    quotes: [...currencies],
  });
  const cached = await cache.get<ExchangeSnapshot>(key);
  if (cached && cached.expiresAt > Date.now())
    return { ...cached.value, source: "cached", stale: false };
  const pending = inflight.get(key);
  if (pending) return pending;
  const operation = (async () => {
    try {
      const snapshot = await provider.rates();
      await cache.set(key, snapshot, cacheTTL.exchange, cacheTTL.exchange * 7);
      return snapshot;
    } catch (error) {
      const reason =
        error instanceof Error
          ? error.message
          : "Exchange provider unavailable";
      if (cached)
        return {
          ...cached.value,
          source: "cached" as const,
          stale: true,
          reason,
        };
      return {
        ...estimatedExchange,
        reason,
        checkedAt: new Date().toISOString(),
      };
    }
  })();
  inflight.set(key, operation);
  try {
    return await operation;
  } finally {
    inflight.delete(key);
  }
}
export function exchangeRateKey(base: Currency, quote: Currency) {
  return `${base}:${quote}`;
}
