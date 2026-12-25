import AxeBuilder from "@axe-core/playwright";
import { type APIRequestContext, expect, test } from "@playwright/test";

/** Mỗi kiểu trang một địa chỉ đại diện, ở cả hai ngôn ngữ */
const samples = [
  "/",
  "/san-pham",
  "/san-pham/binh-xoan",
  "/nhom/den",
  "/bo-suu-tap",
  "/bo-suu-tap/qua-valentine",
  "/dat-lam-rieng",
  "/blog",
  "/blog/van-lop-in-3d",
  "/hoi-dap",
  "/ve-dozu",
  "/lien-he",
  "/chinh-sach",
  "/chinh-sach/doi-tra",
  "/chinh-sach/thong-tin-khach-hang",
  "/nguon-anh",
  "/en",
  "/en/products/thu-nho-de-ban",
  "/en/blog/topic/tips",
  "/en/faq",
  "/en/about",
  "/en/policies/returns",
];
const meta = (html: string, key: string) =>
  new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`).exec(html)?.[1];

async function crawl(request: APIRequestContext) {
  const pages = new Map<string, string>();
  let wave = ["/", "/en"];
  while (wave.length) {
    const found = new Set<string>();
    await Promise.all(
      wave.map(async (path) => {
        const res = await request.get(path);
        expect(res.status(), path).toBe(200);
        const html = await res.text();
        pages.set(path, html);
        for (const [, link] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) found.add(link);
      }),
    );
    wave = [...found].filter((p) => !pages.has(p));
  }
  return pages;
}

test("mọi link nội bộ đều sống, mọi trang đủ thẻ SEO và ảnh chia sẻ", async ({ request }) => {
  const pages = await crawl(request);
  expect(pages.size).toBeGreaterThan(80);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)/g)].map(([, url]) => new URL(url).pathname));
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
  const titles = new Map<string, string>();
  const images = new Set<string>();
  for (const [path, html] of pages) {
    const lang = path === "/en" || path.startsWith("/en/") ? "en" : "vi";
    expect(html, path).toContain(`<html lang="${lang}"`);
    expect(html.match(/<h1/g), `${path}: phải có đúng một h1`).toHaveLength(1);
    const title = /<title>([^<]+)/.exec(html)![1];
    expect(titles.get(title), `${path} trùng tiêu đề với ${titles.get(title)}`).toBeUndefined();
    titles.set(title, path);
    const description = meta(html, "description")!;
    expect(description.length, `${path}: mô tả ${description.length} ký tự`).toBeGreaterThan(40);
    expect(description.length, `${path}: mô tả ${description.length} ký tự`).toBeLessThanOrEqual(200);
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)![1];
    expect(new URL(canonical).pathname).toBe(path);
    for (const l of ["vi", "en", "x-default"]) expect(html, path).toContain(`hrefLang="${l}"`);
    for (const key of ["og:title", "og:description", "og:url", "og:locale", "og:type", "twitter:card"])
      expect(meta(html, key), `${path}: ${key}`).toBeTruthy();
    images.add(new URL(meta(html, "og:image")!).pathname);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
      expect(JSON.parse(json)["@context"]).toBe("https://schema.org");
    }
    // Chỉ trang của hàng mẫu mới bị ẩn khỏi Google
    const sample = html.includes('"@type":"Product"') && !inSitemap.has(path);
    expect(/<meta name="robots" content="noindex/.test(html), `${path}: noindex`).toBe(sample);
    expect(inSitemap.has(path), `${path}: sitemap`).toBe(!sample);
    // Bản dịch phải trỏ ngược lại nhau
    const twin = new RegExp(`<link rel="alternate" hrefLang="${lang === "vi" ? "en" : "vi"}" href="([^"]+)"`).exec(
      html,
    )!;
    expect(pages.has(new URL(twin[1]).pathname), `${path} trỏ tới bản dịch không có: ${twin[1]}`).toBe(true);
  }
  await Promise.all(
    [...images].map(async (src) => {
      const res = await request.get(src);
      expect(res.headers()["content-type"], src).toBe("image/jpeg");
    }),
  );
});

test("địa chỉ lạ trả về 404 đúng ngôn ngữ", async ({ page }) => {
  for (const [path, title] of [
    ["/khong-co", "Không có trang này"],
    ["/san-pham/khong-co", "Không có trang này"],
    ["/en/nope", "This page does not exist"],
    ["/en/blog/nope", "This page does not exist"],
  ]) {
    expect((await page.goto(path))!.status(), path).toBe(404);
    await expect(page.locator("h1"), path).toHaveText(title);
  }
});

for (const width of [360, 390, 768, 1024, 1440])
  test(`không tràn ngang, không lỗi ở ${width}px`, async ({ browser }) => {
    test.slow();
    const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: width < 768 });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
    page.on("pageerror", (e) => errors.push(`${page.url()}: ${e}`));
    for (const path of samples) {
      await page.goto(path);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(extra, `${path} rộng hơn màn hình ${extra}px`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
    await context.close();
  });

for (const colorScheme of ["light", "dark"] as const)
  test.describe(`trợ năng, nền ${colorScheme}`, () => {
    test.use({ colorScheme, reducedMotion: "reduce" } as object);
    for (const path of samples)
      test(path, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "best-practice"])
          .analyze();
        expect(
          violations.map(
            (v) =>
              `${v.id}: ${v.nodes
                .slice(0, 3)
                .map((n) => `${n.target} ${n.failureSummary}`)
                .join(" | ")}`,
          ),
        ).toEqual([]);
      });
  });
