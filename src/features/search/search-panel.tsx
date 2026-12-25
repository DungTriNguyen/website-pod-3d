"use client";

import Link from "next/link";
import { type ReactNode, useDeferredValue, useEffect, useState } from "react";
import { type CategoryRef, plain, searchProducts } from "@/domain/catalog";
import { fmt } from "@/domain/l10n";
import { ContactRow } from "@/features/contact";
import { useI18n } from "@/i18n/client";
import { site } from "@/shared/config/site";
import { readSeen } from "@/shared/lib/seen";
import { track } from "@/shared/lib/track";
import { cn } from "@/shared/lib/utils";
import { Picture } from "@/shared/ui";
import { type SearchData, type SearchItem, type SearchPost, loadSearchData } from "./search-data";

const SHOWN = 6;
const EMPTY: SearchData = { items: [], posts: [] };
const heading = "font-semibold";
const chip =
  "inline-flex min-h-11 items-center rounded-full bg-panel px-4 text-[0.9375rem] transition-colors hover:bg-sky hover:text-ink";

/** Bài viết khớp khi mọi từ khách gõ đều có trong tiêu đề hoặc tóm tắt */
function matchPosts(posts: SearchPost[], query: string) {
  const terms = plain(query).split(" ").filter(Boolean);
  return posts
    .filter((p) => {
      const words = plain(`${p.title} ${p.summary}`).split(" ");
      return terms.length > 0 && terms.every((t) => words.some((w) => w.startsWith(t)));
    })
    .slice(0, 2);
}

/** Phần dưới ô nhập: chưa gõ thì gợi ý, gõ rồi thì kết quả. */
export function SearchPanel({
  listId,
  query: typed,
  active,
  categories,
  onActive,
  onCount,
  onAsk,
  onLeave,
}: {
  listId: string;
  query: string;
  /** id của dòng đang được chọn bằng phím mũi tên */
  active: string;
  categories: CategoryRef[];
  onActive: (id: string) => void;
  onCount: (n: number) => void;
  onAsk: (q: string) => void;
  onLeave: () => void;
}) {
  const t = useI18n();
  const { ui, labels, locale } = t;
  const [data, setData] = useState<SearchData>();
  const [failed, setFailed] = useState(false);
  const [seen] = useState(readSeen);
  const query = useDeferredValue(typed).trim();

  useEffect(() => {
    let left = false;
    loadSearchData(locale).then(
      (d) => !left && setData(d),
      () => !left && setFailed(true),
    );
    return () => {
      left = true;
    };
  }, [locale]);

  const { items, posts } = data ?? EMPTY;
  const found = query ? searchProducts(items, query, categories, labels) : [];
  const articles = query ? matchPosts(posts, query) : [];
  const recent = seen.flatMap((slug) => items.find((p) => p.slug === slug) ?? []).slice(0, 4);
  const picks = recent.length
    ? recent
    : items
        .filter((p) => p.pin != null)
        .sort((a, b) => a.pin! - b.pin!)
        .slice(0, 4);
  const count = query ? Math.min(found.length, SHOWN) + articles.length : picks.length;
  const nothing = !!data && !!query && !found.length;

  useEffect(() => onCount(count), [count, onCount]);
  useEffect(() => {
    if (!nothing) return;
    const wait = setTimeout(() => track("search_empty", { q: query }), 1000);
    return () => clearTimeout(wait);
  }, [nothing, query]);

  const option = (id: string, href: string, className: string, children: ReactNode) => (
    <Link
      key={id}
      id={id}
      role="option"
      aria-selected={active === id}
      tabIndex={-1}
      href={href}
      onClick={onLeave}
      onPointerMove={() => active !== id && onActive(id)}
      className={cn("outline-none", className)}
    >
      {children}
    </Link>
  );
  const row = (p: SearchItem) =>
    option(
      `tim-mon-${p.slug}`,
      t.to("product", p.slug),
      "flex items-center gap-4 px-5 py-2.5 aria-selected:bg-panel md:px-8",
      <>
        <Picture image={{ ...p.image, alt: "" }} sizes="4rem" ratio="1 / 1" className="w-16 shrink-0" />
        <span className="min-w-0 grow">
          <span className="block leading-snug font-semibold">{p.name}</span>
          <span className="block truncate text-[0.9375rem] text-soft">{p.kind}</span>
        </span>
        <span className="shrink-0 text-[0.9375rem]">{p.price}</span>
      </>,
    );

  return (
    <>
      <div className="min-h-0 grow overflow-y-auto overscroll-contain py-6">
        <p role="status" className="sr-only">
          {query && data && fmt(ui.searchFound, { n: found.length })}
        </p>
        {failed && <p className="px-5 text-soft md:px-8">{ui.searchFailed}</p>}

        {!query && (
          <div className="space-y-8 px-5 md:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <p className={cn(heading, "mr-2")}>{ui.searchTry}</p>
              {ui.searchIdeas.map((q) => (
                <button key={q} type="button" onClick={() => onAsk(q)} className={chip}>
                  {q}
                </button>
              ))}
            </div>
            <div className={cn(!data && !failed && "min-h-56")}>
              {picks.length > 0 && (
                <>
                  <p id="tim-goi-y" className={heading}>
                    {recent.length ? ui.seenTitle : ui.searchPicks}
                  </p>
                  <div
                    id={listId}
                    role="listbox"
                    aria-labelledby="tim-goi-y"
                    className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4"
                  >
                    {picks.map((p) =>
                      option(
                        `tim-mon-${p.slug}`,
                        t.to("product", p.slug),
                        "group block aria-selected:text-accent",
                        <>
                          <Picture
                            image={{ ...p.image, alt: "" }}
                            sizes="(min-width: 640px) 10rem, 45vw"
                            ratio="1 / 1"
                          />
                          <span className="mt-2 block leading-snug font-semibold">{p.name}</span>
                          <span className="block text-[0.9375rem] text-soft">{p.price}</span>
                        </>,
                      ),
                    )}
                  </div>
                </>
              )}
            </div>
            <div>
              <p className={heading}>{ui.categories}</p>
              <ul className="mt-1 flex flex-wrap gap-x-6">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={t.to("category", c.slug)}
                      onClick={onLeave}
                      className="flex min-h-11 items-center underline underline-offset-4 hover:text-accent"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {query && data && (
          <>
            {nothing && (
              <div className="px-5 md:px-8">
                <p className="text-xl font-semibold">{fmt(ui.searchNone, { q: query })}</p>
                <p className="mt-2 text-soft">{fmt(ui.searchNoneText, { shop: site.name })}</p>
                <ContactRow
                  location="search_popup"
                  className="mt-6"
                  message={() => fmt(t.msg.lookingFor, { shop: site.name, what: query })}
                />
              </div>
            )}
            {count > 0 && (
              <div id={listId} role="listbox" aria-label={ui.search} className={cn(nothing && "mt-8")}>
                {found.length > 0 && (
                  <div role="group" aria-label={t.nav.products}>
                    {found.slice(0, SHOWN).map(row)}
                  </div>
                )}
                {articles.length > 0 && (
                  <div role="group" aria-labelledby="tim-bai" className={cn(found.length > 0 && "mt-5")}>
                    <p id="tim-bai" role="presentation" className={cn(heading, "px-5 pb-1 md:px-8")}>
                      {ui.searchPosts}
                    </p>
                    {articles.map((p) =>
                      option(
                        `tim-bai-${p.slug}`,
                        t.to("post", p.slug),
                        "block px-5 py-3 aria-selected:bg-panel md:px-8",
                        p.title,
                      ),
                    )}
                  </div>
                )}
              </div>
            )}
            {found.length > SHOWN && (
              <p className="px-5 pt-4 md:px-8">
                <Link
                  href={`${t.to("products")}?q=${encodeURIComponent(query)}`}
                  onClick={onLeave}
                  className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent"
                >
                  {fmt(ui.searchAll, { n: found.length })}
                </Link>
              </p>
            )}
          </>
        )}
      </div>
      <p
        aria-hidden
        className="hidden shrink-0 gap-6 border-t border-line px-8 py-3 text-sm text-soft [@media(hover:hover)]:md:flex"
      >
        {["↑ ↓", "Enter", "Esc"].map((key, i) => (
          <span key={key}>
            <kbd className="mr-1.5 font-sans font-semibold text-fg">{key}</kbd>
            {ui.searchKeys[i]}
          </span>
        ))}
      </p>
    </>
  );
}
