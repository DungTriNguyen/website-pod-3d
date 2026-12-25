"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Suspense,
  ViewTransition,
  addTransitionType,
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import {
  type CategoryRef,
  type FilterKey,
  type Filters,
  type Sort,
  activeCount,
  applyFilters,
  emptyFilters,
  filterOptions,
  readFilters,
  sorts,
  writeFilters,
} from "@/domain/catalog";
import { fmt } from "@/domain/l10n";
import type { ColorKey, Product } from "@/domain/product";
import { ContactRow } from "@/features/contact";
import { useI18n } from "@/i18n/client";
import { site } from "@/shared/config/site";
import { track } from "@/shared/lib/track";
import { cn } from "@/shared/lib/utils";
import { Swatch, buttonClass } from "@/shared/ui";
import { ProductCard } from "./product-card";

type Params = { get(k: string): string | null };
type Props = { products: Product[]; categories: CategoryRef[]; hideCategory?: boolean };
/** Chỉ xếp lại có hiệu ứng khi khách đổi bộ lọc hay cách sắp xếp, còn lúc chuyển trang thì không */
const relayout = { filter: "relayout", default: "none" };

/** Bộ lọc nằm trên đường link nên gửi được cho người khác. Trước khi đọc được link thì hiện đủ danh sách. */
export function ProductListing(props: Props) {
  return (
    <Suspense fallback={<View {...props} params={new URLSearchParams()} />}>
      <FromUrl {...props} />
    </Suspense>
  );
}

function FromUrl(props: Props) {
  return <View {...props} params={useSearchParams()} />;
}

function View({ products, categories, hideCategory, params }: Props & { params: Params }) {
  const t = useI18n();
  const { ui, labels } = t;
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const filters = useMemo(() => readFilters(params), [params]);
  // Ô vừa bấm đổi dấu ngay, còn danh sách sắp lại theo sau
  const [chosen, setChosen] = useOptimistic(filters);
  const [text, setText] = useState(filters.q);
  const query = useDeferredValue(text);

  // Link đổi từ bên ngoài (nút Quay lại, ô tìm trên đầu trang) thì ô tìm ở đây đổi theo
  const [seen, setSeen] = useState(filters.q);
  if (seen !== filters.q) {
    setSeen(filters.q);
    if (filters.q !== text.trim()) setText(filters.q);
  }

  const items = useMemo(
    () => applyFilters(products, { ...filters, q: query }, categories, labels),
    [products, filters, query, categories, labels],
  );
  const groups = useMemo(
    () => filterOptions(products, categories, labels).filter((g) => !(hideCategory && g.key === "nhom")),
    [products, categories, hideCategory, labels],
  );
  const count = activeCount(chosen);

  const write = (f: Filters) => {
    const qs = writeFilters(f);
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  };
  /** Đổi bộ lọc: các thẻ còn lại trượt về chỗ mới thay vì nhảy */
  const rearrange = (f: Filters) =>
    startTransition(() => {
      addTransitionType("filter");
      setChosen(f);
      write(f);
    });
  const type = (value: string) => {
    setText(value);
    write({ ...filters, q: value });
  };
  const toggle = (key: FilterKey, value: string) => {
    const now = chosen.groups[key];
    const next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value];
    rearrange({ ...chosen, q: text, groups: { ...chosen.groups, [key]: next } });
    track("filter", { key, value });
  };
  const clear = () => {
    setText("");
    rearrange({ ...emptyFilters(), sort: chosen.sort });
  };

  useEffect(() => {
    if (!query.trim() || items.length) return;
    const t = setTimeout(() => track("search_empty", { q: query }), 1000);
    return () => clearTimeout(t);
  }, [query, items.length]);

  const panel = (scope: string) => (
    <div className="space-y-8">
      {groups.map((g) => (
        <fieldset key={g.key}>
          <legend className="font-semibold">{g.title}</legend>
          <div className={cn("mt-2", g.key === "mau" && "grid grid-cols-2 gap-x-2")}>
            {g.options.map((o) => (
              <label
                key={o.value}
                className="flex min-h-11 items-center gap-2 whitespace-nowrap hover:text-accent lg:min-h-9"
              >
                <input
                  type="checkbox"
                  name={`${scope}-${g.key}`}
                  checked={chosen.groups[g.key].includes(o.value)}
                  onChange={() => toggle(g.key, o.value)}
                  className="size-5 shrink-0 accent-red"
                />
                {g.key === "mau" && <Swatch color={o.value as ColorKey} />}
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[16.5rem_1fr] lg:gap-12 xl:gap-16">
      <aside aria-label={ui.filters} className="hidden lg:block">
        {panel("side")}
      </aside>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-3">
          <div className="relative w-full sm:w-auto sm:grow">
            <label htmlFor="tim" className="sr-only">
              {ui.searchBox}
            </label>
            <Search aria-hidden className="pointer-events-none absolute top-4 left-4 size-4 text-soft" />
            <input
              ref={input}
              id="tim"
              type="search"
              value={text}
              onChange={(e) => type(e.target.value)}
              placeholder={ui.searchBox}
              autoComplete="off"
              enterKeyHint="search"
              className="h-12 w-full scroll-mt-28 rounded-full border border-edge bg-bg pr-12 pl-11 placeholder:text-soft [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
              <button
                type="button"
                aria-label={ui.clearSearch}
                onClick={() => {
                  type("");
                  input.current?.focus();
                }}
                className="absolute top-0.5 right-1 grid size-11 place-items-center rounded-full"
              >
                <X aria-hidden className="size-5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => drawer.current?.showModal()}
            className={buttonClass("outline", "grow px-4 sm:grow-0 lg:hidden")}
          >
            <SlidersHorizontal aria-hidden className="size-4" />
            {ui.filters}
            {count > 0 && ` (${count})`}
          </button>
          <div className="relative grow sm:grow-0">
            <select
              aria-label={ui.sort}
              value={chosen.sort}
              onChange={(e) => rearrange({ ...chosen, q: text, sort: e.target.value as Sort })}
              className="h-12 w-full appearance-none rounded-full border border-edge bg-bg pr-10 pl-4"
            >
              {sorts.map((value) => (
                <option key={value} value={value}>
                  {labels.sorts[value]}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-4 size-4" />
          </div>
        </div>

        <div className="mt-4 flex min-h-11 flex-wrap items-center gap-2">
          <p aria-live="polite" className="mr-2 text-soft">
            {fmt(ui.items, { n: items.length })}
          </p>
          {groups.flatMap((g) =>
            g.options
              .filter((o) => chosen.groups[g.key].includes(o.value))
              .map((o) => (
                <button
                  key={`${g.key}-${o.value}`}
                  type="button"
                  aria-label={fmt(ui.removeFilter, { name: o.label })}
                  onClick={() => toggle(g.key, o.value)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-panel px-4 text-[0.9375rem] hover:bg-sky hover:text-ink lg:min-h-9"
                >
                  {o.label}
                  <X aria-hidden className="size-4" />
                </button>
              )),
          )}
          {count > 0 && (
            <button
              type="button"
              onClick={clear}
              className="min-h-11 px-2 text-[0.9375rem] underline underline-offset-4 lg:min-h-9"
            >
              {ui.clearAll}
            </button>
          )}
        </div>

        {items.length > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-12">
            {items.map((p, i) => (
              <ViewTransition key={p.slug} default="none" update={relayout} enter={relayout} exit={relayout}>
                <li>
                  <ProductCard product={p} t={t} priority={i < 2} morph heading="h2" />
                </li>
              </ViewTransition>
            ))}
          </ul>
        ) : (
          <div className="mt-6 max-w-xl">
            <h2 className="text-title">{ui.noneTitle}</h2>
            <p className="mt-3 text-soft">{fmt(ui.noneText, { shop: site.name })}</p>
            <button type="button" onClick={clear} className={buttonClass("outline", "mt-6")}>
              {ui.seeAll}
            </button>
            <ContactRow
              location="search_empty"
              className="mt-8"
              message={() => fmt(t.msg.lookingFor, { shop: site.name, what: text.trim() || t.msg.unknownItem })}
            />
            <p className="mt-10 font-semibold">
              {ui.orCategory}{" "}
              {categories.slice(0, 4).map((c, i) => (
                <span key={c.id}>
                  {i > 0 && ", "}
                  <Link
                    href={t.to("category", c.slug)}
                    className="inline-block py-2.5 underline underline-offset-4 hover:text-accent"
                  >
                    {c.name}
                  </Link>
                </span>
              ))}
            </p>
          </div>
        )}
      </div>

      <dialog
        ref={drawer}
        aria-label={ui.filters}
        onClick={(e) => e.target === drawer.current && drawer.current.close()}
        className="mt-auto mb-0 max-h-[88dvh] w-full max-w-none bg-bg text-fg transition-[translate] duration-300 ease-out-soft lg:hidden starting:open:translate-y-full"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg py-2 pr-2 pl-5">
          <p className="text-lg font-semibold">{ui.filters}</p>
          <button
            type="button"
            aria-label={ui.closeFilters}
            onClick={() => drawer.current?.close()}
            className="grid size-11 place-items-center"
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>
        <div className="p-5">{panel("drawer")}</div>
        <div className="sticky bottom-0 flex gap-3 border-t border-line bg-bg p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={clear} className={buttonClass("outline", "flex-1 px-3")}>
            {ui.clearAll}
          </button>
          <button
            type="button"
            onClick={() => drawer.current?.close()}
            className={buttonClass("primary", "flex-1 px-3")}
          >
            {fmt(ui.seeItems, { n: items.length })}
          </button>
        </div>
      </dialog>
    </div>
  );
}
