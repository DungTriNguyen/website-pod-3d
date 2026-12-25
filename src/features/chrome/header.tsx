import Link from "next/link";
import type { CategoryRef } from "@/domain/catalog";
import { SearchButton } from "@/features/search";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { LanguageLink } from "./language-link";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Header({ locale, categories }: { locale: Locale; categories: CategoryRef[] }) {
  const { ui } = getDict(locale);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="wrap flex h-16 items-center gap-1 lg:h-20">
        <Link
          href={href(locale, "home")}
          className="-my-2 mr-auto flex min-h-11 shrink-0 items-center lg:mr-3"
          aria-label={fmt(ui.homeLink, { shop: site.name })}
        >
          <Logo className="h-8 w-auto lg:h-9" />
        </Link>
        <nav aria-label={ui.mainNav} className="mr-auto hidden lg:block">
          <NavLinks />
        </nav>
        <SearchButton categories={categories} />
        <ThemeToggle />
        <LanguageLink className="hidden sm:grid" />
        <MobileMenu categories={categories} />
      </div>
    </header>
  );
}
