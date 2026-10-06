"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { localeFromPath, localizeHref } from "@/i18n/locale";

type Props = ComponentProps<typeof Link>;

export function LocalizedLink({ href, ...props }: Props) {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname);
  const localizedHref =
    typeof href === "string"
      ? localizeHref(href, locale)
      : {
          ...href,
          pathname: localizeHref(href.pathname ?? "/", locale),
        };

  return <Link {...props} href={localizedHref} />;
}
