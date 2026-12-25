import { Plus } from "lucide-react";
import type { FaqGroup, FaqItem } from "@/domain/post";

/**
 * Câu hỏi mở ra, đóng lại bằng thẻ <details> của trình duyệt: không cần JavaScript, tìm trong trang (Ctrl F) vẫn thấy.
 * Kiểu lật mở theo PaperFaq của Fragma UI (MIT, xem THIRD_PARTY.md).
 */
export function FaqItems({ items, name }: { items: FaqItem[]; name: string }) {
  return (
    <div className="border-t border-line">
      {items.map((it) => (
        <details key={it.q} name={name} className="faq group border-b border-line">
          <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 text-lg font-semibold hover:text-accent [&::-webkit-details-marker]:hidden">
            {it.q}
            <Plus
              aria-hidden
              className="size-6 shrink-0 text-accent transition-transform duration-300 ease-out-soft group-open:rotate-45"
            />
          </summary>
          <p className="max-w-[64ch] pb-6 text-soft">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqList({ groups }: { groups: FaqGroup[] }) {
  return groups.map((g) => (
    <section
      key={g.id}
      aria-labelledby={`hoi-${g.id}`}
      className="mt-14 grid gap-x-16 gap-y-4 lg:grid-cols-[1fr_2.2fr]"
    >
      <h2 id={`hoi-${g.id}`} className="text-2xl font-semibold lg:sticky lg:top-28 lg:self-start">
        {g.title}
      </h2>
      <FaqItems items={g.items} name={g.id} />
    </section>
  ));
}
