# Quy tắc cho người và AI sửa code

Đọc `README.md` trước, rồi file trong `docs/` đúng với việc đang làm. Skill dùng chung ở `.claude/skills/`. Trả lời chủ shop bằng tiếng Việt.

## Tầng thư mục (ESLint chặn chiều ngược)

`app` (địa chỉ trang, vài dòng) gọi `views` (nội dung trang), rồi tới `features`, `shared`, `i18n`, `domain`. `data` là nơi duy nhất đọc `src/content`. `domain` không phụ thuộc gì, không có React.

- Tính năng này dùng tính năng kia qua `index.ts`.
- Component phía khách không import `src/domain/schema.ts` và `@/i18n`, để zod và cả hai bộ chữ không bị gửi xuống trình duyệt. Lấy chữ bằng `useI18n()` từ `@/i18n/client`.
- Trang danh sách đọc bộ lọc từ địa chỉ thì không đặt `dynamic = "force-static"`, link có bộ lọc sẽ lỗi hydration.
- `worker/index.ts` là cửa vào trên Cloudflare, bỏ đi là iPhone không phát được video.

## Nội dung

- Chữ khách đọc được phải có cả tiếng Việt và tiếng Anh, không viết cứng trong `.tsx`. Link viết bằng `href(locale, …)`.
- Không bịa đánh giá, số đã bán, chứng nhận hay thông số. Chưa có thì viết "Đang cập nhật" kèm nút nhắn tin. Số liệu trong blog phải có link nguồn. Thẻ đánh giá ví dụ luôn giữ `"sample": true` và nhãn "Ví dụ".
- Con số chính sách chỉ nằm trong `src/content/terms.json`, không viết cứng ở chỗ khác. Đổi con số nào cũng phải có chủ shop đồng ý.
- Không để giá vốn, nhà cung cấp, thông tin khách trong repo: repo này công khai.
- Ảnh của người khác chỉ dùng khi giấy phép cho dùng thương mại, và phải khai trong `image-sources.json`. Không lấy ảnh từ web shop khác, không dùng nhân vật hay logo của hãng.
- Không hứa "in tên miễn phí" hay coi in tên là việc chính: đó là dịch vụ thêm, đang tắt.

## Giao diện

- Màu lấy từ `globals.css`, không viết mã màu trong `.tsx`. Nền, chữ, viền dùng màu theo vai trò để nền tối tự đúng. Không đặt chữ đỏ nhỏ trên nền xanh trời.
- Ảnh vuông góc, nút bo tròn hết cỡ, không đổ bóng, không gradient. Chữ có dấu nên dòng không hẹp dưới 1.12.
- Hiệu ứng: CSS trước, GSAP chỉ gọi qua `whenIdle`. Nội dung phải hiện sẵn khi chưa có JavaScript và khi khách bật giảm chuyển động. Đọc `docs/giao-dien.md` trước khi thêm.
- Vùng bấm tối thiểu 44px. Xem ở 360, 390, 768, 1024, 1440, cả nền sáng lẫn tối, và thử bằng bàn phím.

## Trước khi giao

`npm run typecheck && npm run lint && npm test && npm run build:next && npm run test:e2e`. Đổi thư viện, kiến trúc hay nguồn dữ liệu thì thêm một file trong `docs/adr/`. Chỉ commit, push, deploy khi chủ shop đồng ý.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
