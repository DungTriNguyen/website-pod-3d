# Kiến trúc

Next.js 16 App Router, TypeScript strict, Tailwind 4, chạy trên Cloudflare Workers qua OpenNext. Không có máy chủ dữ liệu: nội dung nằm trong file JSON và Markdown, mọi trang dựng sẵn lúc build.

## Các tầng

```
app/       địa chỉ trang, mỗi file vài dòng, chia hai khung (vi) và (en)
views/     nội dung từng trang, dùng chung cho hai ngôn ngữ
features/  khối có hành vi riêng: catalog, product, search, home, reviews, faq, blog, contact…
shared/    nút, ảnh, SEO, cấu hình shop, hàm dùng chung
i18n/      chữ giao diện và địa chỉ trang của hai ngôn ngữ
data/      nơi DUY NHẤT đọc content/, kiểm tra cấu trúc rồi trả dữ liệu theo ngôn ngữ
domain/    kiểu dữ liệu và luật tính thuần: lọc, tìm kiếm, soạn tin nhắn
content/   products, categories, collections, faq, reviews, terms (.json), posts và policies (.md)
```

Tầng trên dùng tầng dưới, không có chiều ngược. ESLint chặn, xem bảng `uses` trong `eslint.config.mjs`.

Ngoài `src/`: `scripts/` nén ảnh và vẽ ảnh chia sẻ, `worker/` là cửa vào trên Cloudflare, `tests/` là kiểm thử.

## Đường đi của một trang sản phẩm

1. Lúc build, `app/(vi)/san-pham/[slug]/page.tsx` hỏi `data` danh sách slug rồi dựng sẵn từng trang.
2. `data/catalog.ts` đọc `products.json`, kiểm tra bằng zod, ghép ảnh từ `media-manifest.json` và chọn chữ theo ngôn ngữ. Thiếu ảnh hay sai cấu trúc là build dừng, báo đúng chỗ.
3. `views/product.tsx` xếp trang, `features/product` lo phần khách bấm: chọn màu, chọn cỡ, xem ảnh, xem video.
4. Khách bấm nút nhắn tin: `domain/message.ts` soạn tin, `features/contact` chép vào bộ nhớ tạm rồi mở kênh chat.

## Ô tìm kiếm

Bấm nút tìm ở đầu trang thì mở hộp thoại, tải `/du-lieu/tim.<ngôn ngữ>.json` (dựng sẵn lúc build) rồi tìm ngay trên máy khách bằng `searchProducts` trong `domain/catalog.ts`. Trang danh sách dùng cùng hàm này nên hai nơi ra kết quả giống nhau.

## Khi cần lớn hơn

| Khi nào                                        | Làm gì                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| Muốn sửa hàng trên điện thoại, không đụng code | Thêm trang quản trị ghi vào D1, đổi phần đọc trong `data/`, các tầng khác giữ nguyên |
| Video tự lưu quá 25 MB                         | Chuyển sang YouTube hoặc Cloudflare R2                                               |
| Hơn khoảng 300 sản phẩm                        | Trang danh sách tải thêm theo đợt                                                    |

Lý do của các lựa chọn lớn nằm ở `docs/adr/`.
