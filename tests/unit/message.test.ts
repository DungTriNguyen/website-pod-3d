import { describe, expect, it } from "vitest";
import { getProduct } from "@/data";
import { totalPrice } from "@/domain/message";
import { chatUrl } from "@/features/contact/chat-url";
import { clientDict, getDict } from "@/i18n";
import { dateLabel, money } from "@/i18n/format";
import { customMessage, orderMessage } from "@/i18n/message";

const vi = clientDict(getDict("vi"));
const en = clientDict(getDict("en"));
const product = getProduct("vi", "moc-khoa-meo-theu")!;
const base = { product, variant: product.variants[0], size: product.sizes[0] };
const order = (c: Parameters<typeof orderMessage>[0]) => orderMessage(c, "https://x.vn/a", "Dozu", vi);

describe("tin nhắn", () => {
  it("in tên đang tắt thì không cộng tiền, không ghi vào tin", () => {
    expect(totalPrice({ ...base, name: "An" })).toBe(45000);
    expect(order({ ...base, name: "An" })).not.toContain("Thêm tên");
  });
  it("bật in tên thì cộng tiền và ghi tên", () => {
    const on = { ...product, nameService: { ...product.nameService, enabled: true } };
    expect(totalPrice({ ...base, product: on, name: "An" })).toBe(60000);
    expect(order({ ...base, product: on, name: "An" })).toContain("Thêm tên: An");
  });
  it("khách xem bản tiếng Anh thì tin viết bằng tiếng Anh, vẫn có mã sản phẩm", () => {
    const p = getProduct("en", "moc-khoa-meo-theu")!;
    const m = orderMessage({ product: p, variant: p.variants[0], size: p.sizes[0] }, "https://x.vn/a", "Dozu", en);
    expect(m).toContain(p.sku);
    expect(m).toContain("45,000 VND");
    expect(m).not.toContain("Giá");
  });
  it("đặt làm riêng bỏ dòng trống, ngày theo kiểu Việt Nam", () => {
    const m = customMessage(
      { what: "Hộp bút", size: "", color: "", quantity: "2", date: "2027-02-14", budget: "" },
      "Dozu",
      vi,
    );
    expect(m).toContain("Cần trước ngày: 14/02/2027");
    expect(m).not.toContain("Cỡ khoảng");
  });
  it("viết tiền và ngày theo từng ngôn ngữ", () => {
    expect(money(1249000, vi)).toBe("1.249.000đ");
    expect(money(1249000, en)).toBe("1,249,000 VND");
    expect(dateLabel("2026-12-05", vi)).toBe("05/12/2026");
    expect(dateLabel("2026-12-05", en)).toBe("5 Dec 2026");
  });
});

describe("link chat", () => {
  const channel = { id: "messenger", label: "Messenger", url: "https://m.me/dozu", prefill: true } as const;
  it("Messenger và Telegram nhận tin soạn sẵn, giữ dấu và xuống dòng", () => {
    const url = chatUrl(channel, "Chào Dozu & bạn\nGiá: 45.000đ + ship")!;
    expect(url).not.toContain("+");
    expect(new URL(url).searchParams.get("text")).toBe("Chào Dozu & bạn\nGiá: 45.000đ + ship");
  });
  it("kênh không nhận tin soạn sẵn thì giữ nguyên link", () =>
    expect(chatUrl({ id: "zalo", label: "Zalo", url: "https://zalo.me/1" }, "x")).toBe("https://zalo.me/1"));
  it("kênh chưa có link thì trả về null", () => expect(chatUrl({ ...channel, url: null }, "x")).toBeNull());
});
