"use client";

import Link from "next/link";
import { useRef } from "react";
import { Menu, X } from "lucide-react";
import type { CategoryRef } from "@/domain/catalog";
import { useI18n } from "@/i18n/client";
import { mainNav, site } from "@/shared/config/site";
import { LanguageLink } from "./language-link";
import { Logo } from "./logo";

export function MobileMenu({ categories }: { categories: CategoryRef[] }) {
  const { ui, nav, to } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        type="button"
        aria-label={ui.openMenu}
        onClick={() => ref.current?.showModal()}
        className="-mr-2.5 grid size-11 place-items-center lg:hidden"
      >
        <Menu aria-hidden className="size-6" strokeWidth={1.75} />
      </button>
      <dialog
        ref={ref}
        aria-label={ui.menu}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-bg text-fg transition-[opacity,translate] duration-300 ease-out-soft lg:hidden starting:open:translate-x-8 starting:open:opacity-0"
      >
        <div className="wrap flex h-16 items-center justify-between">
          <Logo alt={site.name} className="h-8 w-auto" />
          <button
            type="button"
            aria-label={ui.closeMenu}
            onClick={close}
            className="-mr-2.5 grid size-11 place-items-center"
          >
            <X aria-hidden className="size-6" strokeWidth={1.75} />
          </button>
        </div>
        <nav aria-label={ui.menu} className="wrap pt-2 pb-10">
          <ul>
            {[...mainNav, "faq" as const, "contact" as const].map((r) => (
              <li key={r}>
                <Link href={to(r)} onClick={close} className="flex min-h-13 items-center text-2xl font-semibold">
                  {nav[r]}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-soft">{ui.categories}</p>
          <ul className="mt-1 grid grid-cols-2 gap-x-6">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={to("category", c.slug)}
                  onClick={close}
                  className="flex min-h-12 items-center border-b border-line"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
          <LanguageLink full className="mt-6 inline-grid underline underline-offset-4" />
        </nav>
      </dialog>
    </>
  );
}
