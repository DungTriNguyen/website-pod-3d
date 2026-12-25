import type { Locale } from "@/domain/l10n";
import { en } from "./en";
import { type Dict, vi } from "./vi";

export {
  type L10n,
  type Locale,
  type Localized,
  defaultLocale,
  fmt,
  locales,
  localeInfo,
  localize,
} from "@/domain/l10n";
export { type RouteName, href, routes } from "./routes";
export type { Dict } from "./vi";

const dicts: Record<Locale, Dict> = { vi, en };
/** Từ điển đầy đủ, dùng ở server component. */
export const getDict = (locale: Locale) => dicts[locale];

/** Phần chữ mà component chạy trên máy khách cần. Phần còn lại không gửi xuống để trang nhẹ. */
export type ClientDict = Pick<Dict, "locale" | "ui" | "labels" | "msg" | "nav">;
export const clientDict = ({ locale, ui, labels, msg, nav }: Dict): ClientDict => ({ locale, ui, labels, msg, nav });
