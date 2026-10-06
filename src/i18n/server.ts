import { lang } from "next/root-params";
import { normalizeLocale } from "./locale";
import { translate } from "./messages";

export async function getLocale() {
  return normalizeLocale(await lang());
}

export async function getT() {
  const locale = await getLocale();
  return (message: string, values?: Record<string, string | number>) =>
    translate(locale, message, values);
}
