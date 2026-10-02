export const currencies = [
  "BRL",
  "USD",
  "EUR",
  "GBP",
  "CHF",
  "JPY",
  "CAD",
  "ARS",
] as const;
export type Currency = (typeof currencies)[number];
export type RateTable = Record<Currency, number>;
export type DataSource = "estimated" | "live" | "cached";
export interface ExchangeSnapshot {
  base: "BRL";
  rates: RateTable;
  source: DataSource;
  provider: string;
  updatedAt: string | null;
  checkedAt: string | null;
  stale?: boolean;
  reason?: string;
}
// Indicative development fallback only; values are quote units per BRL, never verified market rates.
export const estimatedExchange: ExchangeSnapshot = {
  base: "BRL",
  rates: {
    BRL: 1,
    USD: 1 / 5.5,
    EUR: 1 / 6.2,
    GBP: 1 / 7.2,
    CHF: 1 / 6.45,
    JPY: 27.3,
    CAD: 0.245,
    ARS: 240,
  },
  source: "estimated",
  provider: "TripPath indicative fallback",
  updatedAt: null,
  checkedAt: null,
};
export function convertMoney(
  amount: number,
  from: Currency,
  to: Currency,
  rates: RateTable,
) {
  if (
    !Number.isFinite(amount) ||
    !Number.isFinite(rates[from]) ||
    rates[from] <= 0 ||
    !Number.isFinite(rates[to]) ||
    rates[to] <= 0
  )
    throw new Error("Invalid monetary amount or exchange rate");
  return (amount / rates[from]) * rates[to];
}
export function money(
  value: number,
  currency: Currency = "BRL",
  rates: RateTable = estimatedExchange.rates,
) {
  return new Intl.NumberFormat(currency === "BRL" ? "pt-BR" : "en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(convertMoney(value, "BRL", currency, rates));
}
export function signedMoney(
  value: number,
  currency: Currency = "BRL",
  rates: RateTable = estimatedExchange.rates,
) {
  return `${value >= 0 ? "+" : "−"} ${money(Math.abs(value), currency, rates)}`;
}
