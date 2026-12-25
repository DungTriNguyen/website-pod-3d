"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { mainNav } from "@/shared/config/site";

export function NavLinks() {
  const { nav, to } = useI18n();
  const path = usePathname();
  return (
    <ul className="flex">
      {mainNav.map((r) => (
        <li key={r}>
          <Link
            href={to(r)}
            aria-current={path === to(r) || path.startsWith(`${to(r)}/`) ? "page" : undefined}
            className="relative flex min-h-11 items-center px-3 whitespace-nowrap after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-red after:transition-transform after:duration-300 after:ease-out-soft hover:after:scale-x-100 aria-[current]:after:scale-x-100 xl:px-4 xl:after:inset-x-4"
          >
            {nav[r]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
