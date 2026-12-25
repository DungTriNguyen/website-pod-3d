import {
  type ColorKey,
  type OccasionKey,
  type Product,
  type TechniqueKey,
  colors,
  minPrice,
  occasions,
  techniques,
} from "./product";

export const priceBands = {
  "duoi-100": { min: 0, max: 99_999 },
  "100-250": { min: 100_000, max: 250_000 },
  "tren-250": { min: 250_001, max: Infinity },
} as const;
export type PriceBand = keyof typeof priceBands;
const bandKeys = Object.keys(priceBands) as PriceBand[];

export const sorts = ["noi-bat", "gia-tang", "gia-giam"] as const;
export type Sort = (typeof sorts)[number];

/** Khóa trên đường link. Mỗi khóa nhận nhiều giá trị, cách nhau bằng dấu phẩy. */
export const filterKeys = ["nhom", "dip", "gia", "mau", "cach-lam"] as const;
export type FilterKey = (typeof filterKeys)[number];
export type Filters = { q: string; sort: Sort; groups: Record<FilterKey, string[]> };
export type CategoryRef = { id: string; slug: string; name: string };

/** Tên hiển thị của các lựa chọn, theo ngôn ngữ đang xem (lấy từ src/i18n) */
export type CatalogLabels = {
  filters: Record<FilterKey, string>;
  colors: Record<ColorKey, string>;
  occasions: Record<OccasionKey, string>;
  techniques: Record<TechniqueKey, string>;
  priceBands: Record<PriceBand, string>;
};

export const emptyFilters = (): Filters => ({
  q: "",
  sort: "noi-bat",
  groups: { nhom: [], dip: [], gia: [], mau: [], "cach-lam": [] },
});

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Lựa chọn của từng bộ lọc. Chỉ hiện lựa chọn có sản phẩm. */
export function filterOptions(products: Product[], categories: CategoryRef[], labels: CatalogLabels) {
  const named = <K extends string>(keys: readonly K[], names: Record<K, string>) =>
    keys.map((value) => ({ value: value as string, label: capital(names[value]) }));
  const all: Record<FilterKey, { value: string; label: string }[]> = {
    nhom: categories.map((c) => ({ value: c.id, label: c.name })),
    gia: named(bandKeys, labels.priceBands),
    dip: named(occasions, labels.occasions),
    mau: named(Object.keys(colors) as ColorKey[], labels.colors),
    "cach-lam": named(techniques, labels.techniques),
  };
  return (Object.keys(all) as FilterKey[])
    .map((key) => ({
      key,
      title: labels.filters[key],
      options: all[key].filter((o) => products.some((p) => matches(p, key, o.value))),
    }))
    .filter((g) => g.options.length > 1);
}

function matches(p: Product, key: FilterKey, value: string): boolean {
  switch (key) {
    case "nhom":
      return p.category === value;
    case "dip":
      return (p.occasions as string[]).includes(value);
    case "mau":
      return p.variants.some((v) => v.color === value);
    case "cach-lam":
      return p.technique === value;
    case "gia": {
      const band = priceBands[value as PriceBand];
      return !!band && p.sizes.some((s) => s.price >= band.min && s.price <= band.max);
    }
  }
}

const known: Partial<Record<FilterKey, readonly string[]>> = {
  dip: occasions,
  gia: bandKeys,
  mau: Object.keys(colors),
  "cach-lam": techniques,
};

export function readFilters(params: { get(k: string): string | null }): Filters {
  const f = emptyFilters();
  f.q = params.get("q") ?? "";
  const sort = params.get("xep") ?? "";
  if ((sorts as readonly string[]).includes(sort)) f.sort = sort as Sort;
  for (const key of filterKeys) {
    const values = params.get(key)?.split(",").filter(Boolean) ?? [];
    const allowed = known[key];
    f.groups[key] = [...new Set(allowed ? values.filter((v) => allowed.includes(v)) : values)];
  }
  return f;
}

export function writeFilters(f: Filters): string {
  const parts: string[] = [];
  if (f.q.trim()) parts.push(`q=${encodeURIComponent(f.q.trim())}`);
  for (const key of filterKeys)
    if (f.groups[key].length) parts.push(`${key}=${f.groups[key].map(encodeURIComponent).join(",")}`);
  if (f.sort !== "noi-bat") parts.push(`xep=${f.sort}`);
  return parts.join("&");
}

export const activeCount = (f: Filters) => filterKeys.reduce((n, k) => n + f.groups[k].length, 0);

export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Như plain nhưng giữ dấu: "đèn" khác "đen" */
const accented = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Hai từ giống nhau, hoặc lệch đúng một ký tự */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y;
}

/** Phần của một món mà việc tìm kiếm cần tới. Ô tìm trên đầu trang chỉ tải chừng này, không tải cả danh mục. */
export type Searchable = Pick<
  Product,
  "name" | "sku" | "kind" | "category" | "keywords" | "summary" | "occasions" | "technique"
> & {
  pin?: number | null;
  variants: Pick<Product["variants"][number], "label" | "color">[];
};

/** 0 = không khớp. Tên và mã nặng nhất, rồi tới từ khóa, cuối cùng là gõ gần đúng. */
function matchScore(p: Searchable, q: string, categoryName: string, labels: CatalogLabels, norm = plain): number {
  const query = norm(q);
  if (!query) return 1;
  if (norm(`${p.name} ${p.sku}`).includes(query) || plain(p.sku).replace(" ", "") === query.replace(" ", "")) return 3;
  const terms = query.split(" ");
  const main = norm([p.name, p.sku, p.kind, categoryName, ...p.keywords].join(" ")).split(" ");
  const all = main.concat(
    norm(
      [
        p.summary,
        labels.techniques[p.technique],
        ...p.occasions.map((o) => labels.occasions[o]),
        ...p.variants.flatMap((v) => [v.label, labels.colors[v.color]]),
      ].join(" "),
    ).split(" "),
  );
  if (terms.every((t) => all.some((w) => w.startsWith(t)))) return 2;
  // Gõ sai chỉ dò trong tên, loại và từ khóa. Từ ngắn phải đúng hẳn, nếu không món nào cũng khớp.
  if (terms.every((t) => main.some((w) => w === t || (t.length >= 4 && (w.startsWith(t) || near(t, w)))))) return 1;
  return 0;
}

/** Các món khớp với chữ khách gõ, khớp nhất đứng trước. Bỏ trống thì trả về đủ, món ghim đứng trước. */
export function searchProducts<P extends Searchable>(
  products: P[],
  q: string,
  categories: CategoryRef[],
  labels: CatalogLabels,
): P[] {
  const nameOf = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  const rank = (p: P) => p.pin ?? 1000;
  const score = (p: P, norm = plain) => matchScore(p, q, nameOf(p.category), labels, norm);
  // Khách gõ có dấu và có món khớp đúng dấu thì chỉ lấy các món đó, để "đèn" không ra đồ màu đen
  const exact = accented(q) !== plain(q) && products.some((p) => score(p, accented) > 1);
  return products
    .filter((p) => !exact || score(p, accented) > 1)
    .map((p) => ({ p, score: score(p) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || rank(a.p) - rank(b.p))
    .map(({ p }) => p);
}

export function applyFilters(
  products: Product[],
  f: Filters,
  categories: CategoryRef[],
  labels: CatalogLabels,
): Product[] {
  const found = searchProducts(products, f.q, categories, labels).filter((p) =>
    filterKeys.every((k) => !f.groups[k].length || f.groups[k].some((v) => matches(p, k, v))),
  );
  if (f.sort === "noi-bat") return found;
  const way = f.sort === "gia-tang" ? 1 : -1;
  return found.sort((a, b) => way * (minPrice(a) - minPrice(b)));
}
