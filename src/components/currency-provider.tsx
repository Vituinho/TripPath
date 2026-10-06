"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { z } from "zod";
import { useT } from "@/i18n/client";
import {
  currencies,
  estimatedExchange,
  money as formatMoney,
  signedMoney as formatSigned,
  type Currency,
  type ExchangeSnapshot,
} from "@/lib/currency";
const exchangeSchema = z.object({
  base: z.literal("BRL"),
  rates: z.object({
    BRL: z.literal(1),
    USD: z.number().positive(),
    EUR: z.number().positive(),
    GBP: z.number().positive(),
    CHF: z.number().positive(),
    JPY: z.number().positive(),
    CAD: z.number().positive(),
    ARS: z.number().positive(),
  }),
  source: z.enum(["estimated", "live", "cached"]),
  provider: z.string(),
  updatedAt: z.string().nullable(),
  checkedAt: z.string().nullable(),
  stale: z.boolean().optional(),
  reason: z.string().optional(),
});
const CurrencyContext = createContext<{
  currency: Currency;
  exchange: ExchangeSnapshot;
  select: (currency: Currency) => void;
}>({ currency: "BRL", exchange: estimatedExchange, select: () => {} });
let sessionCurrency: Currency = "BRL",
  cachedRaw: string | null = null,
  cachedExchange = estimatedExchange;
const subscribePreferences = (listener: () => void) => {
  window.addEventListener("trippath-currency", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("trippath-currency", listener);
    window.removeEventListener("storage", listener);
  };
};
function readCurrency(): Currency {
  try {
    const saved = localStorage.getItem("trippath-display-currency");
    if (currencies.includes(saved as Currency)) return saved as Currency;
  } catch {
    /* Session preference remains available. */
  }
  return sessionCurrency;
}
function readExchange() {
  try {
    const raw = localStorage.getItem("trippath-exchange");
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      const rates = exchangeSchema.safeParse(JSON.parse(raw ?? "null"));
      cachedExchange =
        rates.success &&
        rates.data.checkedAt &&
        Date.now() - Date.parse(rates.data.checkedAt) < 7 * 86400_000
          ? {
              ...rates.data,
              source:
                rates.data.source === "estimated" ? "estimated" : "cached",
              stale: true,
            }
          : estimatedExchange;
    }
  } catch {
    /* Invalid cached data is ignored. */
  }
  return cachedExchange;
}
export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const currency = useSyncExternalStore(
    subscribePreferences,
    readCurrency,
    () => "BRL" as Currency,
  );
  const storedExchange = useSyncExternalStore(
    subscribePreferences,
    readExchange,
    () => estimatedExchange,
  );
  const [loadedExchange, setExchange] = useState<ExchangeSnapshot>();
  const exchange = loadedExchange ?? storedExchange;
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/exchange", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Exchange rates unavailable");
        return response.json();
      })
      .then((value) => {
        const parsed = exchangeSchema.parse(value);
        setExchange(parsed);
        try {
          localStorage.setItem("trippath-exchange", JSON.stringify(parsed));
        } catch {
          /* Optional local cache. */
        }
      })
      .catch(() => {
        /* Cached or indicative rates keep prices readable offline. */
      });
    return () => controller.abort();
  }, []);
  const select = (next: Currency) => {
    sessionCurrency = next;
    try {
      localStorage.setItem("trippath-display-currency", next);
    } catch {
      /* Session preference still works. */
    }
    window.dispatchEvent(new Event("trippath-currency"));
  };
  return (
    <CurrencyContext.Provider value={{ currency, exchange, select }}>
      {children}
    </CurrencyContext.Provider>
  );
}
export function useCurrency() {
  return useContext(CurrencyContext);
}
export function useMoney() {
  const { currency, exchange } = useCurrency();
  return {
    money: (amount: number) => formatMoney(amount, currency, exchange.rates),
    signedMoney: (amount: number) =>
      formatSigned(amount, currency, exchange.rates),
  };
}
export function CurrencySelector() {
  const t = useT();
  const { currency, exchange, select } = useCurrency();
  const sourceLabel =
    exchange.source === "live"
      ? "Live"
      : exchange.source === "cached"
        ? "Cached"
        : "Estimated";
  const label = t(sourceLabel);
  const description = t(
    "{provider} · {source} · rates as of {updated}. Display conversion only; your saved budget remains BRL.",
    {
      provider: exchange.provider,
      source: label,
      updated: exchange.updatedAt ?? t("no verified update date"),
    },
  );
  return (
    <label className="currency-selector" title={description}>
      <span className="sr-only">{t("Display currency")}</span>
      <select
        aria-label={t("Display currency")}
        value={currency}
        onChange={(event) => select(event.target.value as Currency)}
      >
        {currencies.map((currency) => (
          <option key={currency}>{currency}</option>
        ))}
      </select>
      <small>
        {label}
        {exchange.stale ? ` · ${t("stale")}` : ""}
      </small>
    </label>
  );
}
