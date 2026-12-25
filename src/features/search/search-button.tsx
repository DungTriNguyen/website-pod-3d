"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, Suspense, lazy, useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { CategoryRef } from "@/domain/catalog";
import { useI18n } from "@/i18n/client";
import { loadSearchData } from "./search-data";

const loadPanel = () => import("./search-panel");
const Panel = lazy(() => loadPanel().then((m) => ({ default: m.SearchPanel })));
const LIST = "tim-nhanh-ket-qua";

/**
 * Nút tìm trên đầu trang, bấm vào thì mở ô tìm nổi giữa màn hình (điện thoại thì kín màn hình).
 * Ô nhập nằm sẵn trong trang nên mở ra là gõ được ngay; phần kết quả chỉ tải khi khách rê chuột tới hoặc mở ra.
 * Phím tắt: "/" hoặc Ctrl K. Chưa có JavaScript thì nút dẫn sang trang sản phẩm.
 */
export function SearchButton({ categories }: { categories: CategoryRef[] }) {
  const { ui, to, locale } = useI18n();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [opened, setOpened] = useState(false);
  const [text, setText] = useState("");
  const [active, setActive] = useState("");
  const [count, setCount] = useState(0);

  const warm = () => {
    void loadPanel();
    loadSearchData(locale).catch(() => {});
  };
  const open = () => {
    if (dialog.current?.open) return;
    warm();
    setOpened(true);
    dialog.current?.showModal();
    input.current?.focus();
  };
  const close = () => dialog.current?.close();
  const type = (value: string) => {
    setText(value);
    setActive("");
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = (e.target as Element).closest?.("input, textarea, select, [contenteditable]");
      const slash = e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
      const k = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey);
      // Đang mở menu hay khung xem ảnh thì thôi, tránh hai lớp chồng nhau
      if ((!slash && !k) || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const move = (e: KeyboardEvent, step: number) => {
    const options = [...(dialog.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    if (!options.length) return;
    e.preventDefault();
    const now = options.findIndex((o) => o.id === active);
    const next = options[now < 0 ? (step > 0 ? 0 : options.length - 1) : now + step];
    next?.scrollIntoView({ block: "nearest" });
    setActive(next?.id ?? "");
  };
  const submit = () => {
    if (active) return document.getElementById(active)?.click();
    if (!text.trim()) return;
    close();
    router.push(`${to("products")}?q=${encodeURIComponent(text.trim())}`);
  };

  return (
    <>
      <form
        action={to("products")}
        onSubmit={(e) => {
          e.preventDefault();
          open();
        }}
      >
        <button
          type="submit"
          aria-label={ui.search}
          aria-haspopup="dialog"
          onPointerEnter={warm}
          onFocus={warm}
          className="grid size-11 place-items-center text-soft hover:text-accent max-xl:text-fg xl:mr-2 xl:flex xl:w-64 xl:items-center xl:gap-3 xl:rounded-full xl:border xl:border-edge xl:px-4 xl:text-[0.9375rem] xl:transition-colors xl:hover:border-fg xl:hover:text-fg"
        >
          <Search aria-hidden className="size-6 xl:size-4" strokeWidth={1.75} />
          <span className="hidden grow text-left xl:block">{ui.searchHint}</span>
          <kbd aria-hidden className="hidden font-sans xl:block">
            /
          </kbd>
        </button>
      </form>

      <dialog
        ref={dialog}
        aria-label={ui.search}
        onClick={(e) => e.target === dialog.current && close()}
        onClose={() => type("")}
        className="popup m-0 h-dvh max-h-none w-full max-w-none flex-col bg-bg text-fg open:flex md:mx-auto md:mt-20 md:h-fit md:max-h-[calc(100dvh-7rem)] md:w-[46rem]"
      >
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex shrink-0 items-center gap-3 border-b border-line pr-2 pl-5 md:pr-4 md:pl-8"
        >
          <Search aria-hidden className="size-6 shrink-0 text-accent" strokeWidth={1.75} />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label={ui.searchBox}
            aria-autocomplete="list"
            aria-expanded={count > 0}
            aria-controls={count > 0 ? LIST : undefined}
            aria-activedescendant={active || undefined}
            value={text}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") move(e, 1);
              if (e.key === "ArrowUp") move(e, -1);
              // Trình duyệt dùng lần Esc đầu để xóa chữ, ở đây bấm một lần là đóng luôn
              if (e.key === "Escape" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                close();
              }
            }}
            placeholder={ui.searchHint}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-16 min-w-0 grow bg-transparent text-lg outline-none placeholder:text-soft md:h-20 md:text-2xl [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              onClick={() => {
                type("");
                input.current?.focus();
              }}
              className="min-h-11 shrink-0 px-2 text-[0.9375rem] underline underline-offset-4 hover:text-accent"
            >
              {ui.clearSearch}
            </button>
          )}
          <button
            type="button"
            aria-label={ui.close}
            onClick={close}
            className="grid size-11 shrink-0 place-items-center hover:text-accent"
          >
            <X aria-hidden className="size-6" strokeWidth={1.75} />
          </button>
        </form>
        {opened && (
          <Suspense fallback={<div className="grow md:h-96" />}>
            <Panel
              listId={LIST}
              query={text}
              active={active}
              categories={categories}
              onActive={setActive}
              onCount={setCount}
              onAsk={(q) => {
                type(q);
                input.current?.focus();
              }}
              onLeave={close}
            />
          </Suspense>
        )}
      </dialog>
    </>
  );
}
