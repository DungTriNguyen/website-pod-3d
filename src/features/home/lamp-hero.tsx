import Link from "next/link";
import type { Product } from "@/domain/product";
import { type Dict, fmt, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { Picture, buttonClass } from "@/shared/ui";
import { LampSwitch } from "./lamp-switch";

const photo = "!absolute inset-0";
const sizes = "(min-width: 1024px) 50vw, 100vw";

/**
 * Cùng một chiếc đèn chụp ban ngày và ban đêm. Nền sáng thì thấy ảnh ban ngày, nền tối thì thấy đèn đang sáng.
 * Lúc mở trang, tấm ảnh được đầu in "in" ra từ dưới lên (CSS, không chờ JavaScript).
 */
export function LampHero({ lamp, t }: { lamp: Product; t: Dict }) {
  const home = t.pages.home;
  const [day] = lamp.variants[0].images;
  const night = lamp.night ?? day;
  const shop = site.name;
  return (
    <section className="bg-sky lg:grid lg:min-h-[min(46rem,calc(100svh-7.5rem))] lg:grid-cols-2 dark:bg-deep">
      <div className="wrap flex flex-col justify-center py-10 md:py-14 lg:mr-0 lg:max-w-[42rem] lg:py-20 lg:pr-14">
        <h1 className="text-hero">{site.tagline[t.locale]}</h1>
        <p className="mt-5 max-w-[34ch] text-lg">{fmt(home.lead, { shop })}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={href(t.locale, "products")} className={buttonClass("primary")}>
            {home.cta}
          </Link>
          <Link
            href={href(t.locale, "product", lamp.slug)}
            className={buttonClass("outline", "border-ink/50 hover:border-ink dark:border-edge dark:hover:border-fg")}
          >
            {home.lamp}
          </Link>
        </div>
      </div>
      <div className="relative aspect-[4/5] max-h-[80svh] w-full overflow-hidden sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:max-h-none">
        <div data-fx="drift" className="print-in absolute inset-0 overflow-hidden">
          <Picture
            image={day}
            alt={fmt(home.day, { name: lamp.name })}
            sizes={sizes}
            priority
            className={`${photo} dark:hidden`}
          />
          <Picture
            image={night}
            alt={fmt(home.night, { name: lamp.name })}
            sizes={sizes}
            priority="low"
            className={`${photo} hidden dark:block`}
          />
        </div>
        <Nozzle />
        <LampSwitch className="absolute bottom-5 left-5 md:left-10 lg:bottom-8 lg:left-8" />
      </div>
    </section>
  );
}

function Nozzle() {
  return (
    <div aria-hidden className="print-head pointer-events-none absolute inset-0">
      <div className="absolute inset-0">
        <svg viewBox="0 0 48 60" className="absolute -top-14 -left-6 w-12">
          <rect width="48" height="30" className="fill-ink" />
          <path d="M10 30h28v10L28 54v6h-8v-6L10 40Z" className="fill-red" />
        </svg>
      </div>
    </div>
  );
}
