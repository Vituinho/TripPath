"use client";
import { useMoney } from "./currency-provider";
export function Money({ value }: { value: number }) {
  const { money } = useMoney();
  return <>{money(value)}</>;
}
