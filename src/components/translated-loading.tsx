"use client";

import { useT } from "@/i18n/client";

export function TranslatedLoading({ message }: { message: string }) {
  const t = useT();
  return <div className="loading-state">{t(message)}</div>;
}
