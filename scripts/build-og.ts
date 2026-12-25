/**
 * Ảnh chia sẻ 1200x630 cho mọi trang, mỗi ngôn ngữ một bộ: public/og/<ngôn ngữ>/<tên>.jpg
 * Tên file khớp với tham số image của pageMetadata trong src/views.
 * Tự chạy trước mỗi lần build. Trang nào không đổi chữ và ảnh thì bỏ qua cho nhanh.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { en } from "../src/i18n/en.ts";
import { vi } from "../src/i18n/vi.ts";
import { site } from "../src/shared/config/site.ts";

const OUT = "public/og";
const CACHE = "node_modules/.cache/dozu-og.json";
/** Đổi số này khi sửa bố cục ảnh để vẽ lại tất cả */
const LAYOUT = 2;
type Lang = "vi" | "en";
type Text = string | { vi: string; en?: string };
type Card = { name: string; title: Text; note?: Text; image: string };

const json = async (name: string) => JSON.parse(await readFile(`src/content/${name}.json`, "utf8"));
const [products, categories, collections, manifest] = await Promise.all(
  ["products", "categories", "collections", "generated/media-manifest"].map(json),
);
const both = (pick: (d: typeof vi) => string): Text => ({ vi: pick(vi), en: pick(en) });
const lowest = (p: { sizes: { price: number }[] }): Text => {
  const prices = p.sizes.map((s) => s.price);
  const n = String(Math.min(...prices));
  const many = new Set(prices).size > 1;
  const label = (d: typeof vi, price: string) => (many ? d.ui.from.replace("{price}", price) : price);
  return {
    vi: label(vi, `${n.replace(/\B(?=(\d{3})+$)/g, ".")}đ`),
    en: label(en, `${n.replace(/\B(?=(\d{3})+$)/g, ",")} VND`),
  };
};
const lead: string = products.toSorted(
  (a: { pin: number | null }, b: { pin: number | null }) => (a.pin ?? 99) - (b.pin ?? 99),
)[0].variants[0].images[0];

const cards: Card[] = [
  { name: "trang-chu", title: site.tagline, image: lead },
  { name: "san-pham", title: both((d) => d.pages.products.heading), image: "den-nam-1" },
  { name: "bo-suu-tap", title: both((d) => d.pages.collections.title), image: collections[0].cover },
  { name: "blog", title: both((d) => d.pages.blog.lead), image: "may-in-1" },
  { name: "hoi-dap", title: both((d) => d.pages.faq.title), image: "cuon-nhua-1" },
  { name: "ve-dozu", title: both((d) => d.pages.about.title), image: "ban-lam-viec-1" },
  { name: "lien-he", title: both((d) => d.pages.contact.title), image: lead },
  { name: "chinh-sach", title: both((d) => d.pages.policy.title), image: lead },
  { name: "dat-lam-rieng", title: both((d) => d.pages.custom.title), image: "cuon-nhua-1" },
  ...products.map((p: { slug: string; name: Text; sizes: { price: number }[]; variants: { images: string[] }[] }) => ({
    name: `mon-${p.slug}`,
    title: p.name,
    note: lowest(p),
    image: p.variants[0].images[0],
  })),
  ...categories.map((c: { id: string; name: Text; blurb: Text; cover: string }) => ({
    name: `nhom-${c.id}`,
    title: c.name,
    note: c.blurb,
    image: c.cover,
  })),
  ...collections.map((c: { id: string; name: Text; cover: string }) => ({
    name: `bo-${c.id}`,
    title: c.name,
    image: c.cover,
  })),
  ...Object.keys(vi.pages.blog.topics).map((id) => ({
    name: `chu-de-${id}`,
    title: both((d) => d.pages.blog.topics[id as keyof typeof d.pages.blog.topics].name),
    note: "Blog",
    image: "may-in-1",
  })),
];
const jobs = (["vi", "en"] as Lang[]).flatMap((lang) =>
  cards.map((c) => ({
    file: `${lang}/${c.name}.jpg`,
    title: say(c.title, lang),
    note: c.note && say(c.note, lang),
    image: c.image,
  })),
);
/** Trang viết bằng Markdown: tiêu đề và ảnh bìa nằm ở đầu file */
for (const { dir, prefix, note, image } of [
  { dir: "posts", prefix: "bai", note: () => "Blog", image: null },
  { dir: "policies", prefix: "chinh-sach", note: (d: typeof vi) => d.pages.policy.title, image: lead },
])
  for (const file of await readdir(`src/content/${dir}`)) {
    const [, id, lang] = /^(.+)\.(vi|en)\.md$/.exec(file) ?? [];
    if (!id) continue;
    const text = await readFile(`src/content/${dir}/${file}`, "utf8");
    const field = (key: string) => new RegExp(`^${key}: *(.+?)\\r?$`, "m").exec(text)?.[1] ?? "";
    jobs.push({
      file: `${lang}/${prefix}-${id}.jpg`,
      title: field("title"),
      note: note(lang === "en" ? en : vi),
      image: image ?? field("cover"),
    });
  }
function say(text: Text, lang: Lang) {
  return typeof text === "string" ? text : (text[lang] ?? text.vi);
}

const fonts = await Promise.all(
  (["latin", "latin-ext", "vietnamese"] as const).flatMap((subset) =>
    ([400, 600] as const).map(async (weight) => ({
      name: `Lexend ${subset}`,
      weight,
      data: await readFile(`node_modules/@fontsource/lexend/files/lexend-${subset}-${weight}-normal.woff`),
    })),
  ),
);
const fontFamily = "Lexend latin, Lexend latin-ext, Lexend vietnamese";
const logo = `data:image/svg+xml;base64,${(await readFile("public/brand/dozu-ngang.svg")).toString("base64")}`;
const node = (type: string, style: object, children?: unknown, props: object = {}) => ({
  type,
  props: { style, children, ...props },
});

async function draw({ title, note, image }: (typeof jobs)[number]) {
  const size = title.length > 60 ? 46 : title.length > 28 ? 58 : 76;
  const svg = await satori(
    node(
      "div",
      {
        boxSizing: "border-box",
        width: 640,
        height: 630,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 56px",
        fontFamily,
        color: "#1b1a2e",
      },
      [
        node("img", { height: 62 }, undefined, { src: logo, height: 62 }),
        node(
          "div",
          { display: "flex", flexDirection: "column" },
          [
            node("div", { fontSize: size, fontWeight: 600, lineHeight: 1.18, letterSpacing: "-0.02em" }, title),
            note && node("div", { marginTop: 20, fontSize: 32, lineHeight: 1.35 }, note),
          ].filter(Boolean),
        ),
      ],
    ) as Parameters<typeof satori>[0],
    { width: 640, height: 630, fonts },
  );
  const photo = await sharp(`public/media/${image}-${manifest[image].widths.at(-1)}.webp`)
    .resize(560, 630, { fit: "cover", position: "attention" })
    .toBuffer();
  return sharp({ create: { width: 1200, height: 630, channels: 3, background: "#bfe0ee" } })
    .composite([
      { input: photo, left: 640, top: 0 },
      { input: Buffer.from(svg), left: 0, top: 0 },
    ])
    .jpeg({ quality: 84 })
    .toBuffer();
}

await Promise.all(["vi", "en"].map((l) => mkdir(`${OUT}/${l}`, { recursive: true })));
const cache: Record<string, string> = JSON.parse(await readFile(CACHE, "utf8").catch(() => "{}"));
let drawn = 0;
const queue = [...jobs];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      if (!manifest[job.image]) throw new Error(`${job.file}: chưa có ảnh ${job.image}`);
      const key = createHash("sha1")
        .update(JSON.stringify([LAYOUT, job, manifest[job.image].blur]))
        .digest("hex");
      const exists = await stat(`${OUT}/${job.file}`).catch(() => null);
      if (exists && cache[job.file] === key) continue;
      await writeFile(`${OUT}/${job.file}`, await draw(job));
      cache[job.file] = key;
      drawn++;
    }
  }),
);
await mkdir("node_modules/.cache", { recursive: true });
await writeFile(CACHE, JSON.stringify(cache));
if (!process.env.SITE_URL?.startsWith("https://"))
  console.warn("Chưa đặt SITE_URL là tên miền thật: link gửi cho Google và ảnh chia sẻ sẽ trỏ về localhost.");
console.log(`Ảnh chia sẻ: ${jobs.length} ảnh, vẽ mới ${drawn}`);
