import Link from "next/link";
import { type Locale, getDict, href } from "@/i18n";
import { breadcrumbLd } from "@/shared/lib/seo";
import { JsonLd } from "./json-ld";

/** Mục cuối là trang đang xem; màn hình hẹp thì ẩn vì tiêu đề nằm ngay bên dưới. */
export function Breadcrumb({ locale, items }: { locale: Locale; items: { name: string; path: string }[] }) {
  const t = getDict(locale);
  const all = [{ name: t.nav.home, path: href(locale, "home") }, ...items];
  const last = all.length - 1;
  return (
    <nav aria-label={t.ui.breadcrumb} className="text-[0.9375rem] text-soft">
      <ol className="flex flex-wrap gap-x-2">
        {all.map((it, i) => (
          <li key={it.path} className={i === last ? "hidden items-center gap-2 sm:flex" : "flex items-center gap-2"}>
            {i > 0 && <span aria-hidden>/</span>}
            {i === last ? (
              <span aria-current="page">{it.name}</span>
            ) : (
              <Link href={it.path} className="flex min-h-11 items-center hover:text-accent">
                {it.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbLd(all)} />
    </nav>
  );
}
