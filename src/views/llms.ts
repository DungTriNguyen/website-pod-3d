import { getCategories, getCollections, getFaq, getPolicies, getPosts, getProducts } from "@/data";
import { fmt, getDict, href } from "@/i18n";
import { cmLabel, daysLabel, priceLabel } from "@/i18n/format";
import { site } from "@/shared/config/site";
import { absoluteUrl } from "@/shared/lib/utils";

/** Bản tóm tắt web dạng Markdown cho trợ lý AI (llmstxt.org). Lấy thẳng từ dữ liệu nên luôn khớp với trang. */
export function llmsText() {
  const t = getDict("vi");
  const { pages } = t;
  const link = (name: string, path: string, note = "") => `- [${name}](${absoluteUrl(path)})${note && `: ${note}`}`;
  const shop = site.name;
  if (!site.indexable) return `# ${shop}\n`;
  const products = getProducts("vi").filter((p) => site.indexSamples || !p.demo);
  return `# ${shop}

> ${pages.home.description}

${fmt(pages.about.lead, { shop })} Web chỉ trưng bày: khách nhắn Zalo, Messenger, Instagram hoặc Telegram để mua, không có giỏ hàng và thanh toán trên web. Giá ghi bằng đồng Việt Nam. Bản tiếng Anh: ${absoluteUrl(href("en", "home"))}

${products.length ? "## Sản phẩm\n\n" : ""}${products
    .map(
      (p) =>
        `${link(p.name, href("vi", "product", p.slug), `${priceLabel(p, t)}, ${p.sizes.map((s) => cmLabel(s, t)).join(" hoặc ")}, làm ${daysLabel(p, t)}. ${p.summary}`)}\n`,
    )
    .join("")}
## Nhóm hàng và bộ sưu tập

${[
  ...getCategories("vi").map((c) => link(c.name, href("vi", "category", c.slug), c.blurb)),
  ...getCollections("vi").map((c) => link(c.name, href("vi", "collection", c.slug), c.lead)),
].join("\n")}

## Hỏi đáp

${getFaq("vi")
  .flatMap((g) => g.items.map((it) => `### ${it.q}\n\n${it.a}`))
  .join("\n\n")}

## Bài viết

${getPosts("vi")
  .map((p) => link(p.title, href("vi", "post", p.slug), p.summary))
  .join("\n")}

## Thông tin

${[
  ...(["about", "contact"] as const).map((r) => link(t.nav[r], href("vi", r))),
  ...getPolicies("vi").map((p) => link(p.title, href("vi", "policyPage", p.slug), p.summary)),
].join("\n")}
`;
}
