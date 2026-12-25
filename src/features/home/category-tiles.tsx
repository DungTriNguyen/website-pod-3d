import Link from "next/link";
import type { Category } from "@/domain/product";
import { type Dict, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { cn } from "@/shared/lib/utils";
import { Picture } from "@/shared/ui";

const tones = {
  red: "on-red bg-red text-white",
  sky: "bg-sky text-ink",
  ink: "on-ink bg-deep text-white",
  mist: "bg-panel",
} as const;
const tile = "group flex h-full min-h-60 flex-col justify-between gap-3 overflow-hidden p-4 lg:aspect-square md:p-6";

/** Ô vuông màu phẳng, ảnh cắt tròn: lặp lại hình vuông và hình tròn trong logo. */
export function CategoryTiles({ categories, t }: { categories: Category[]; t: Dict }) {
  const { yourDesign, yourDesignNote } = t.pages.home;
  return (
    <ul className="grid grid-cols-2 md:grid-cols-4">
      {categories.map((c) => (
        <li key={c.id}>
          <Link href={href(t.locale, "category", c.slug)} className={cn(tile, tones[c.tone])}>
            <Label name={c.name} note={c.blurb} />
            <Picture
              image={c.cover}
              alt=""
              fx="roll"
              sizes="(min-width: 768px) 16vw, 32vw"
              ratio="1 / 1"
              className="w-[68%] self-end rounded-full"
              imgClassName="transition-[scale] duration-700 ease-out-soft group-hover:scale-[1.06]"
            />
          </Link>
        </li>
      ))}
      {site.customOrders && categories.length % 2 === 1 && (
        <li>
          <Link href={href(t.locale, "custom")} className={cn(tile, tones.red)}>
            <Label name={yourDesign} note={yourDesignNote} />
            <span
              aria-hidden
              data-fx="roll"
              className="grid aspect-square w-[68%] place-items-center self-end rounded-full bg-white"
            >
              <span className="relative block size-1/3 transition-[rotate] duration-700 ease-out-soft group-hover:rotate-90 before:absolute before:inset-x-0 before:top-1/2 before:h-1.5 before:-translate-y-1/2 before:bg-red after:absolute after:inset-y-0 after:left-1/2 after:w-1.5 after:-translate-x-1/2 after:bg-red" />
            </span>
          </Link>
        </li>
      )}
    </ul>
  );
}

const Label = ({ name, note }: { name: string; note: string }) => (
  <span>
    <span className="block text-xl leading-snug font-semibold underline-offset-4 group-hover:underline md:text-2xl">
      {name}
    </span>
    <span className="block text-[0.9375rem]">{note}</span>
  </span>
);
