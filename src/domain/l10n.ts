/** Thêm ngôn ngữ mới: thêm mã ở đây, thêm một file từ điển trong src/i18n, một cột trong src/i18n/routes.ts và một nhánh route trong src/app. */
export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";

export const localeInfo: Record<Locale, { name: string; short: string; og: string; hreflang: string }> = {
  vi: { name: "Tiếng Việt", short: "VI", og: "vi_VN", hreflang: "vi" },
  en: { name: "English", short: "EN", og: "en_US", hreflang: "en" },
};

/** Chữ có hai bản trong file dữ liệu: { "vi": "...", "en": "..." } */
export type L10n = Record<Locale, string>;

/** Cùng cấu trúc nhưng mọi chỗ { vi, en } chỉ còn giá trị của một ngôn ngữ */
export type Localized<T> = T extends { vi: infer V; en: unknown }
  ? V
  : T extends object
    ? { [K in keyof T]: Localized<T[K]> }
    : T;

const isL10n = (v: object): v is Record<Locale, unknown> =>
  "vi" in v && "en" in v && Object.keys(v).length === locales.length;

/** Lấy đúng một ngôn ngữ ra khỏi dữ liệu. Gọi ở tầng data, nên giao diện chỉ thấy chuỗi bình thường. */
export function localize<T>(value: T, locale: Locale): Localized<T> {
  if (Array.isArray(value)) return value.map((v) => localize(v, locale)) as Localized<T>;
  if (value && typeof value === "object") {
    if (isL10n(value)) return value[locale] as Localized<T>;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, locale)])) as Localized<T>;
  }
  return value as Localized<T>;
}

/** Điền chỗ trống: fmt("Xem {n} món", { n: 5 }) */
export const fmt = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
