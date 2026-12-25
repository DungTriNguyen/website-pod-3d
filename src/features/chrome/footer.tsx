import Link from "next/link";
import type { CategoryRef } from "@/domain/catalog";
import { ContactRow } from "@/features/contact";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { footerNav, site } from "@/shared/config/site";

export function Footer({
  locale,
  categories,
  policies,
}: {
  locale: Locale;
  categories: CategoryRef[];
  policies: { slug: string; title: string }[];
}) {
  const { ui, nav } = getDict(locale);
  const link = "flex min-h-11 items-center text-white/80 hover:text-white";
  return (
    <footer className="on-ink bg-deep text-white">
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1fr] lg:gap-8 lg:py-20">
        <div>
          <p className="max-w-sm text-2xl leading-snug font-semibold text-balance lg:text-3xl lg:leading-snug">
            {fmt(ui.footerAsk, { shop: site.name })}
          </p>
          <ContactRow location="footer" dark className="mt-6" />
        </div>
        <nav aria-label={ui.categories}>
          <h2 className="font-semibold">{ui.categories}</h2>
          <ul className="mt-2 grid grid-cols-2 lg:grid-cols-1">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={href(locale, "category", c.slug)} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={ui.info}>
          <h2 className="font-semibold">{ui.info}</h2>
          <ul className="mt-2 grid grid-cols-2 lg:grid-cols-1">
            {footerNav.map((r) => (
              <li key={r}>
                <Link href={href(locale, r)} className={link}>
                  {nav[r]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={nav.policy}>
          <h2 className="font-semibold">
            <Link href={href(locale, "policy")} className="hover:text-sky">
              {nav.policy}
            </Link>
          </h2>
          <ul className="mt-2 grid sm:grid-cols-2 lg:grid-cols-1">
            {policies.map((p) => (
              <li key={p.slug}>
                <Link href={href(locale, "policyPage", p.slug)} className={link}>
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 py-6 text-white/80">
          <img src="/brand/dozu-ngang-trang.svg" alt={site.name} width={110} height={32} className="h-7 w-auto" />
          <p>{site.tagline[locale]}</p>
        </div>
      </div>
    </footer>
  );
}
