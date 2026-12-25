---
name: fragma-ui
description: Lấy một thành phần giao diện của Fragma UI về web Dozu, hoặc sửa các thành phần đã phỏng theo Fragma UI (nút sáng/tối, slide đánh giá, hỏi đáp). Dùng khi chủ shop muốn thêm hiệu ứng "giống Fragma UI".
---

# Dùng Fragma UI trong dự án Dozu

Fragma UI (https://github.com/minh-kendo25/Fragma-UI, giấy phép MIT) là bộ sưu tập thành phần tương tác, không phải thư viện cài qua npm cho dự án này. Mỗi thành phần nằm trong `src/pieces/<Tên>.tsx` của repo đó.

## Đã lấy về

| Của Fragma UI                 | Trong dự án                              | Đã đổi gì                                                |
| ----------------------------- | ---------------------------------------- | -------------------------------------------------------- |
| `MarbleSwitch`                | `src/features/chrome/theme-toggle.tsx`   | Vẽ bằng CSS phẳng, bỏ WebGL                              |
| `ReviewLens`, `PrintCarousel` | `src/features/reviews/review-slider.tsx` | Cuộn ngang thật của trình duyệt, phóng thẻ giữa bằng CSS |
| `PaperFaq`                    | `src/features/faq/faq-list.tsx`          | Dùng `<details>`, không cần JavaScript để mở             |

## Khi lấy thêm một thành phần

1. Đọc mã nguồn của thành phần và phần phụ thuộc. Loại nếu cần WebGL, thư viện mới hoặc hơn khoảng 10 KB JavaScript.
2. Giữ ý tưởng chuyển động, viết lại bằng những gì dự án có: CSS trước, rồi tới `whenIdle` (GSAP tải sau khi trang hiện xong).
3. Màu, bo góc, chữ theo `src/app/globals.css` và `docs/giao-dien.md`. Không chép màu của bản gốc.
4. Nội dung phải đọc được khi tắt JavaScript, khi khách bật giảm chuyển động, và dùng được bằng bàn phím.
5. Ghi một dòng "Phỏng theo … của Fragma UI (MIT, xem THIRD_PARTY.md)" ở đầu component và thêm vào bảng trên cùng `THIRD_PARTY.md`.
