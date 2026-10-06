"use client";

import { usePathname } from "next/navigation";
import { useCallback } from "react";
import { localeFromPath } from "./locale";
import { translate } from "./messages";

export function useLocale() {
  return localeFromPath(usePathname() ?? "/");
}

export function useT() {
  const locale = useLocale();
  return useCallback(
    (message: string, values?: Record<string, string | number>) =>
      translate(locale, message, values),
    [locale],
  );
}
