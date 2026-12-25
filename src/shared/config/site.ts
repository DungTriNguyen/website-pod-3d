import type { L10n } from "@/domain/l10n";
import type { StaticRoute } from "@/i18n/routes";

/** Thông tin chung của shop. Đổi tên, khẩu hiệu hay link liên hệ thì chỉ sửa file này. */
export type ChannelId = "zalo" | "messenger" | "instagram" | "telegram";
export type Channel = { id: ChannelId; label: string; url: string | null; prefill?: boolean };

export const site = {
  name: "Dozu",
  tagline: { vi: "Đồ gì cũng có chỗ", en: "There is a spot for it" } satisfies L10n,
  /** Cho Google và các công cụ tìm kiếm đọc web. false thì mọi trang đều bị chặn. */
  indexable: true,
  /** Trang của hàng mẫu (demo: true) có lên Google không. Để false thì khách không tìm ra món shop chưa bán. */
  indexSamples: false,
  /** Nhận làm theo mẫu của khách. false thì ẩn trang và mọi lối vào "Đặt làm riêng". */
  customOrders: true,
};

/**
 * Kênh chưa có link thì để null: nút vẫn chép tin nhắn và nói rõ link đang cập nhật. Kênh đầu là nút chính.
 * Dạng link:  Zalo https://zalo.me/<số hoặc mã OA> · Messenger https://m.me/<tên trang>
 *             Instagram https://ig.me/m/<tên> · Telegram https://t.me/<tên>
 * prefill: kênh nhận tin soạn sẵn qua ?text= nên khách chỉ việc bấm gửi (Messenger, Telegram có; Zalo, Instagram không).
 */
export const channels: Channel[] = [
  { id: "zalo", label: "Zalo", url: null },
  { id: "messenger", label: "Messenger", url: null, prefill: true },
  { id: "instagram", label: "Instagram", url: null },
  { id: "telegram", label: "Telegram", url: null, prefill: true },
];

const on = (r: StaticRoute) => site.customOrders || r !== "custom";
/** Menu trên đầu trang và các link ở chân trang */
export const mainNav = (["products", "collections", "custom", "blog", "about"] as StaticRoute[]).filter(on);
export const footerNav = (
  ["collections", "custom", "blog", "faq", "about", "contact", "credits"] as StaticRoute[]
).filter(on);
