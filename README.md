# Website Dozu

Web trưng bày đồ in 3D và đồ in hình, tiếng Việt và tiếng Anh, nền sáng và tối, có blog. Không có giỏ hàng: khách chọn mẫu, bấm nút, web soạn sẵn tin nhắn để gửi qua Zalo, Messenger, Instagram hoặc Telegram.

Next.js 16 (App Router), TypeScript, Tailwind 4, GSAP, chạy trên Cloudflare Workers qua OpenNext.

## Chạy trên máy

Cần Node 24 LTS (tối thiểu 22.18).

```bash
npm install
npm run dev          # http://localhost:3000, tiếng Anh ở /en
```

| Lệnh                                            | Việc                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| `npm run typecheck`, `npm run lint`, `npm test` | Kiểm tra trước khi đẩy code                                                         |
| `npm run build:next`                            | Vẽ ảnh chia sẻ rồi dựng bản Next.js                                                 |
| `npm run test:e2e`                              | Thử bản vừa dựng bằng trình duyệt thật (lần đầu: `npx playwright install chromium`) |
| `npm run preview`                               | Dựng bằng OpenNext và chạy thử đúng môi trường Cloudflare                           |
| `npm run images`                                | Nén ảnh trong `assets-src/`, chỉ thêm hoặc thay ảnh trùng tên                       |
| `npm run images:fetch`                          | Tải lại ảnh gốc khai báo trong `src/content/image-sources.json`                     |

## Tài liệu

| Muốn                                                      | Đọc                                      |
| --------------------------------------------------------- | ---------------------------------------- |
| Thêm sản phẩm, ảnh, video, bài blog, đánh giá, chính sách | [docs/noi-dung.md](docs/noi-dung.md)     |
| Hiểu cách chia thư mục                                    | [docs/kien-truc.md](docs/kien-truc.md)   |
| Đổi màu, thêm hiệu ứng                                    | [docs/giao-dien.md](docs/giao-dien.md)   |
| Thêm trang, sửa bản dịch                                  | [docs/ngon-ngu.md](docs/ngon-ngu.md)     |
| SEO, ảnh khi chia sẻ link                                 | [docs/seo.md](docs/seo.md)               |
| Kiểm thử                                                  | [docs/kiem-thu.md](docs/kiem-thu.md)     |
| Đưa lên Cloudflare                                        | [docs/trien-khai.md](docs/trien-khai.md) |
| Lý do các lựa chọn lớn                                    | [docs/adr](docs/adr/README.md)           |

## Trước khi mở bán

- [ ] Thay hết sản phẩm có `"demo": true`: tên, giá, kích thước, chất liệu, ảnh, video.
- [ ] Điền link Zalo, Messenger, Instagram, Telegram trong `src/shared/config/site.ts`.
- [ ] Duyệt các con số chính sách trong `src/content/terms.json` (số ngày đổi trả, tiền cọc, bảo hành đèn…) và đọc lại 4 trang trong `src/content/policies/`.
- [ ] Ghi tên người bán, địa chỉ, giờ trả lời ở trang Liên hệ và câu chuyện thật của shop ở trang Về Dozu, trong `src/i18n/vi.ts` và `en.ts` (tìm "Đang cập nhật"). Bán hàng từ xa bắt buộc có tên và địa chỉ người bán.
- [ ] Đọc lại 6 bài blog và trang Hỏi đáp, sửa chỗ nào chưa đúng với cách shop làm.
- [ ] Có đánh giá thật thì ghi vào `src/content/reviews.json`. Có một đánh giá thật, hoặc hết hàng mẫu, là các thẻ ví dụ tự ẩn.
- [ ] Đặt biến `SITE_URL` là tên miền thật lúc build. Google đọc được web ngay khi lên mạng, riêng trang của hàng mẫu vẫn ẩn. Dải nhắc trên đầu trang tự mất khi không còn món nào `"demo": true`.
- [ ] Mở web trên một máy iPhone và một máy Android, từ link gửi trong Zalo.
