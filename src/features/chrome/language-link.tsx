"use client";

import { type Locale, localeInfo, locales } from "@/domain/l10n";
import { useI18n } from "@/i18n/client";
import { href } from "@/i18n/routes";
import { cn } from "@/shared/lib/utils";

/** Trang nào cũng khai báo bản dịch của mình trong <link rel="alternate" hreflang>, nút này đi theo link đó. */
function twinPath(locale: Locale) {
  const link = document.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${localeInfo[locale].hreflang}"]`,
  );
  return link ? new URL(link.href).pathname : href(locale, "home");
}

export function LanguageLink({ className, full = false }: { className?: string; full?: boolean }) {
  const { locale, ui } = useI18n();
  const other = locales.find((l) => l !== locale)!;
  const point = (e: React.SyntheticEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = twinPath(other);
  };
  return (
    // Hai ngôn ngữ là hai khung trang riêng nên tải lại cả trang
    <a
      href={href(other, "home")}
      hrefLang={localeInfo[other].hreflang}
      lang={other}
      onPointerEnter={point}
      onFocus={point}
      onClick={point}
      aria-label={full ? undefined : ui.otherLanguage}
      className={cn("grid h-11 min-w-11 place-items-center font-semibold hover:text-accent", className)}
    >
      {full ? ui.otherLanguage : localeInfo[other].short}
    </a>
  );
}
