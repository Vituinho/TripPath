export type Currency = "BRL" | "EUR" | "USD";
// Illustrative internal exchange rates. All seeded prices are stored in BRL.
export const exchangeRates: Record<Currency, number> = {
  BRL: 1,
  EUR: 6.2,
  USD: 5.5,
};
export function money(value: number, currency: Currency = "BRL") {
  return new Intl.NumberFormat(currency === "BRL" ? "pt-BR" : "en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value / exchangeRates[currency]);
}
export function signedMoney(value: number) {
  return `${value >= 0 ? "+" : "−"} ${money(Math.abs(value))}`;
}
