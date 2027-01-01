import { readFileSync, readdirSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  getCategories,
  getCollections,
  getFaq,
  getHeroSlides,
  getPolicies,
  getPosts,
  getProduct,
  getImageCredits,
  getProducts,
  getReviews,
  getSampleReviews,
  getSeasonal,
  hasSamples,
} from "@/data";
import { renderMarkdown } from "@/data/markdown";
import { parseFrontMatter } from "@/domain/front-matter";
import { searchProducts } from "@/domain/catalog";
import { galleryOf } from "@/domain/product";
import { postSchema } from "@/domain/schema";
import { getDict, href, locales } from "@/i18n";
import { channels, site } from "@/shared/config/site";
import { sitemapEntries } from "@/views/sitemap";

const read = (name: string) => JSON.parse(readFileSync(`src/content/${name}.json`, "utf8"));

/** Mọi chuỗi trong một cây dữ liệu, kèm đường dẫn tới nó */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}/${k}`));
}

describe("bản dịch", () => {
  it("dữ liệu có tiếng Việt thì phải có tiếng Anh", () => {
    const missing: string[] = [];
    const walk = (v: unknown, path: string) => {
      if (!v || typeof v !== "object") return;
      if ("vi" in v && !(v as { en?: string }).en) missing.push(path);
      for (const [k, x] of Object.entries(v)) walk(x, `${path}/${k}`);
    };
    for (const f of ["products", "categories", "collections", "faq", "reviews"]) walk(read(f), f);
    for (const p of read("products"))
      for (const k of ["name", "kind", "summary", "description", "care", "inBox"])
        if (typeof p[k] === "string") missing.push(`${p.slug}/${k}`);
    expect(missing).toEqual([]);
  });
  it("chữ giao diện hai ngôn ngữ có cùng chỗ trống {…}", () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    const en = new Map(strings(getDict("en")));
    for (const [path, text] of strings(getDict("vi")))
      expect(`${path} ${holes(en.get(path)!)}`).toBe(`${path} ${holes(text)}`);
  });
  it("mỗi bài viết có đủ hai ngôn ngữ", () => {
    for (const p of getPosts("vi")) expect(Object.keys(p.slugs).sort(), p.id).toEqual(["en", "vi"]);
    expect(getPosts("en")).toHaveLength(getPosts("vi").length);
  });
});

describe("bài viết", () => {
  const head =
    "title: A\nslug: a\nsummary: " + "x".repeat(70) + "\ntopic: meo\ncover: hoa-2\ncoverAlt: B\ndate: 2026-12-25";
  it("đọc phần khai báo, kể cả file lưu kiểu Windows", () => {
    const { meta, body } = parseFrontMatter(
      `---\n${head}\nproducts: mot, hai\n---\n\nChữ`.replace(/\n/g, "\r\n"),
      "a.md",
      postSchema,
    );
    expect(meta.products).toEqual(["mot", "hai"]);
    expect(body).toBe("Chữ");
  });
  it("khai báo sai thì báo đúng tên file và chỗ sai", () => {
    expect(() => parseFrontMatter(`---\n${head.replace("meo", "linh-tinh")}\n---\nx`, "bai.vi.md", postSchema)).toThrow(
      /bai\.vi\.md: topic/,
    );
  });
  it("bỏ thẻ HTML lạ và link javascript", () => {
    const { html } = renderMarkdown(
      "<script>alert(1)</script>\n\n[x](javascript:alert(1)) <img src=x onerror=alert(1)>",
    );
    expect(html).not.toMatch(/<script|<img|href="javascript/);
  });
  it("hai tiêu đề trùng chữ vẫn có hai địa chỉ khác nhau", () => {
    const ids = renderMarkdown("## Đo cỡ\n\n## Đo cỡ").headings.map((h) => h.id);
    expect(ids[0]).toBe("do-co");
    expect(new Set(ids).size).toBe(2);
  });
  it("link nội bộ trong bài đều dẫn tới trang có thật", () => {
    for (const l of locales)
      for (const p of getPosts(l))
        for (const [, path] of p.html.matchAll(/href="(\/[^"#?]*)/g)) {
          const slug = /\/(?:san-pham|products)\/([^/]+)$/.exec(path)?.[1];
          if (slug) expect(getProduct(l, slug), `${p.id}: ${path}`).toBeDefined();
          if (l === "en") expect(path, p.id).toMatch(/^\/en(\/|$)/);
        }
  });
});

describe("sản phẩm và bộ sưu tập", () => {
  it("video đứng ngay sau ảnh đầu, ảnh dùng chung nằm cuối", () => {
    const p = getProduct("vi", "binh-xoan")!;
    const shared = { ...p.variants[0].images[0], id: "chung" };
    const items = galleryOf({ ...p, photos: [shared] }, p.variants[0]);
    expect(items[0].kind).toBe("image");
    expect(items[1].kind).toBe("video");
    expect(items.at(-1)).toMatchObject({ id: "chung" });
  });
  it("file video khai báo đều có trong public", () => {
    for (const p of getProducts("vi"))
      for (const v of p.videos) if (v.src) expect(existsSync(`public${v.src}`), v.src).toBe(true);
  });
  it("tới mùa thì chọn bộ theo mùa, hết mùa thì lấy bộ thường", () => {
    expect(getSeasonal("vi", "2027-02-01")?.id).toBe("tet");
    expect(getSeasonal("vi", "2027-02-10")?.id).toBe("valentine");
    expect(getSeasonal("vi", "2027-06-01")?.season).toBeNull();
    expect(getCollections("en").map((c) => c.id)).toEqual(getCollections("vi").map((c) => c.id));
  });
  it("ảnh mượn mang tên người chụp để web ghi ảnh minh họa, ảnh của Dozu thì không", () => {
    const rong = getProducts("vi").find((p) => p.slug === "rong-khop")!;
    expect(rong.variants[0].images[0].credit).toBe("Snapmaker 3D Printer");
    for (const s of getImageCredits()) expect(s.author).not.toBe("");
  });
  it("đầu trang chủ có đúng 4 ảnh ngang, mỗi ảnh gắn một món khác nhau, đủ hai ngôn ngữ", () => {
    for (const locale of locales) {
      const slides = getHeroSlides(locale);
      expect(slides).toHaveLength(4);
      expect(new Set(slides.map((s) => s.product.slug)).size).toBe(4);
      for (const s of slides) expect(s.image.width, s.image.id).toBeGreaterThan(s.image.height);
    }
    expect(getHeroSlides("en")[0].product.name).not.toBe(getHeroSlides("vi")[0].product.name);
  });

  it("mỗi ảnh khai báo trong manifest đều có file", () => {
    const files = new Set(readdirSync("public/media"));
    const manifest: Record<string, { widths: number[] }> = read("generated/media-manifest");
    for (const [id, m] of Object.entries(manifest))
      for (const w of m.widths) expect(files.has(`${id}-${w}.webp`), `${id}-${w}`).toBe(true);
  });
});

describe("chính sách", () => {
  it("bốn trang, đủ hai ngôn ngữ, không còn chỗ trống chưa điền số", () => {
    for (const l of locales) {
      expect(
        getPolicies(l).map((p) => p.id),
        l,
      ).toEqual(["mua-hang", "giao-hang", "doi-tra", "thong-tin-khach-hang"]);
      for (const p of getPolicies(l)) {
        expect(Object.keys(p.slugs).sort()).toEqual(["en", "vi"]);
        expect(p.html, p.id).not.toMatch(/\{\w+\}/);
      }
      for (const it of getFaq(l).flatMap((g) => g.items)) expect(it.a).not.toMatch(/\{\w+\}/);
    }
  });
  it("link nội bộ trong chính sách đều có trang", () => {
    const pages = new Set(sitemapEntries().map((e) => new URL(e.url).pathname));
    for (const l of locales)
      for (const p of getPolicies(l))
        for (const [, path] of p.html.matchAll(/href="(\/[^"#?]*)/g))
          expect(pages.has(path), `${l}/${p.id}: ${path}`).toBe(true);
  });
});

it("từ gợi ý trong ô tìm đều ra món", () => {
  for (const l of locales)
    for (const q of getDict(l).ui.searchIdeas)
      expect(
        searchProducts(getProducts(l), q, getCategories(l), getDict(l).labels).length,
        `${l}: ${q}`,
      ).toBeGreaterThan(0);
});

describe("hàng mẫu", () => {
  it("đánh giá ví dụ không bao giờ lẫn vào đánh giá thật", () => {
    for (const l of locales) {
      expect(getReviews(l).some((r) => r.sample)).toBe(false);
      expect(getSampleReviews(l).every((r) => r.sample)).toBe(true);
      if (getReviews(l).length || !hasSamples) expect(getSampleReviews(l)).toEqual([]);
    }
  });
  it("trang của hàng mẫu không nằm trong sitemap", () => {
    if (site.indexSamples) return;
    const urls = sitemapEntries().map((e) => new URL(e.url).pathname);
    for (const l of locales)
      for (const p of getProducts(l)) expect(urls.includes(href(l, "product", p.slug)), p.slug).toBe(!p.demo);
  });
  it("hết hàng mẫu thì phải có link kênh chính và bỏ hết đánh giá ví dụ", () => {
    if (hasSamples) return;
    expect(channels[0].url).not.toBeNull();
    expect(read("reviews").filter((r: { sample?: boolean }) => r.sample)).toEqual([]);
  });
});
