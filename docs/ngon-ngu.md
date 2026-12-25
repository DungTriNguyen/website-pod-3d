# Hai ngôn ngữ

Tiếng Việt là mặc định và nằm ở gốc (`/san-pham`), tiếng Anh nằm sau `/en` (`/en/products`). Web không tự chuyển theo máy của khách: ai vào cũng thấy tiếng Việt, bấm nút EN để đổi và được đưa tới đúng trang đang xem.

- Địa chỉ từng trang ở cả hai ngôn ngữ: `src/i18n/routes.ts`. Viết link bằng `href(locale, "products")`, không gõ tay.
- Chữ giao diện: `src/i18n/vi.ts` là gốc. `en.ts` thiếu một dòng là `npm run typecheck` báo lỗi.
- Component phía khách lấy chữ bằng `useI18n()` từ `@/i18n/client`. Đừng import `@/i18n` ở đó, cả hai bộ chữ sẽ bị gửi xuống máy khách.
- Tin nhắn khách gửi cho shop soạn theo ngôn ngữ khách đang xem.

**Thêm trang:** thêm dòng vào `routes.ts`, viết nội dung trong `src/views/`, tạo hai file route mỏng trong `src/app/(vi)/` và `src/app/(en)/en/`, thêm vào `src/views/sitemap.ts`, rồi thêm địa chỉ vào `tests/e2e/pages.spec.ts`.

**Thêm ngôn ngữ thứ ba:** thêm mã vào `locales` trong `src/domain/l10n.ts` rồi sửa theo các chỗ TypeScript báo thiếu.
