import { Marked } from "marked";
import { plain } from "@/domain/catalog";
import type { Heading } from "@/domain/post";
import { getMedia } from "./media";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Markdown thành HTML. Thẻ HTML viết tay trong bài bị đổi thành chữ thường, link javascript: bị bỏ. */
export function renderMarkdown(body: string) {
  const headings: Heading[] = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      html: ({ text }) => escape(text),
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const text = inner.replace(/<[^>]+>/g, "");
        const base = plain(text).replace(/ /g, "-") || "muc";
        const id = headings.some((h) => h.id === base) ? `${base}-${headings.length}` : base;
        if (depth === 2) headings.push({ id, text });
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
      link({ href, tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (!/^(https?:\/\/|\/|#)/.test(href)) return inner;
        const out = href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escape(href)}"${out}>${inner}</a>`;
      },
      /** ![mô tả](ma-anh) lấy ảnh đã nén trong media-manifest */
      image({ href, text }) {
        const m = getMedia(href, text);
        const src = (w: number) => `/media/${m.id}-${w}.webp`;
        return `<img src="${src(m.widths.at(-1)!)}" srcset="${m.widths.map((w) => `${src(w)} ${w}w`).join(", ")}" sizes="(min-width: 768px) 44rem, 100vw" width="${m.width}" height="${m.height}" alt="${escape(text)}" loading="lazy" decoding="async">`;
      },
      table({ header, rows }) {
        const cell = (tag: string, c: (typeof header)[number]) =>
          `<${tag}${tag === "th" ? ' scope="col"' : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        return `<div class="table-scroll" tabindex="0"><table><thead><tr>${header.map((c) => cell("th", c)).join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => cell("td", c)).join("")}</tr>`)
          .join("")}</tbody></table></div>\n`;
      },
    },
  });
  const html = marked.parse(body, { async: false });
  return { html, headings };
}
