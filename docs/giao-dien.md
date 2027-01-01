# Giao diện và chuyển động

## Màu

Khai báo ở đầu `src/app/globals.css`, hai nhóm:

- **Màu thương hiệu**, không đổi: `red`, `sky`, `ink`.
- **Màu theo vai trò**, tự đổi khi sang nền tối: `bg`, `panel`, `fg`, `soft`, `line`, `edge`, `accent`, `deep`.

Component dùng nhóm vai trò cho nền, chữ, viền (`bg-panel text-soft`). Mảng luôn giữ một nền thì đặt `data-theme="light"` ngay trên khối đó. Không đặt chữ đỏ nhỏ trên nền xanh trời.

Lần đầu vào, web theo máy của khách. Khách bấm nút đổi nền thì nhớ lựa chọn đó. Đoạn script đặt nền chạy trước khi trang hiện nên không chớp trắng (`src/shared/lib/theme.ts`).

## Hình khối

Ảnh vuông góc, nút bo tròn hết cỡ, không đổ bóng, không gradient. Dòng chữ không hẹp dưới 1.12 vì dấu tiếng Việt chồng hai tầng. Vùng bấm tối thiểu 44px.

## Chuyển động

Ý chung: mọi thứ hiện ra như đang được in, từng lớp từ dưới lên. Không làm mờ dần cho mọi khối.

| Hiệu ứng                                         | Cách làm                                                    |
| ------------------------------------------------ | ----------------------------------------------------------- |
| Ảnh nền đầu trang tự đổi, vạch chạy dưới tên món | CSS, `hero-slide` trong `globals.css`, không chờ JavaScript |
| Khối in ra khi cuộn tới                          | thêm `data-fx="print"`                                      |
| Ảnh trôi chậm hơn trang                          | `data-fx="drift"` trên khung bọc ảnh                        |
| Ảnh tròn lăn vào                                 | `data-fx="roll"`                                            |
| Nét SVG chạy theo tay cuộn                       | `data-fx="thread"` trên `<path>`                            |
| Sợi nhựa nối các bước làm                        | `Steps` trong `src/shared/page/steps.tsx`                   |
| Sản phẩm trượt về chỗ mới khi lọc                | View Transition, `product-listing.tsx`                      |
| Vạch tiến độ khi đọc bài                         | CSS theo cuộn, class `read-line`                            |
| Kéo dải ảnh, dải đánh giá bằng chuột             | `useDragScroll` trong `src/shared/lib`                      |
| Chiếc bình được in theo tay cuộn                 | `src/features/home/layer-story.tsx`                         |
| Ảnh ở thẻ bay thành ảnh lớn ở trang sản phẩm     | View Transition, `Morph` trong `src/shared/ui`              |
| Thẻ đánh giá giữa phóng to                       | CSS theo cuộn, trình duyệt cũ thì thẻ bằng nhau             |

Luật khi thêm hiệu ứng mới:

1. CSS làm được thì dùng CSS. Cần GSAP thì gọi qua `whenIdle` (`src/shared/lib/gsap.ts`): GSAP chỉ tải khi trang đã hiện xong, tự dọn khi rời trang, và không tải nếu khách bật giảm chuyển động.
2. Chỉ đổi `transform`, `opacity`, `clip-path`.
3. Nội dung ban đầu phải hiện sẵn. Khối đang trong màn hình thì không giấu đi để cho hiện lại.

## Mức phải giữ

Đo ngày 2026-12-25 trên máy phát triển, giả lập điện thoại 390px, máy chậm 4 lần, mạng 12 Mbps: nội dung chính hiện sau khoảng 0,35 giây, bố cục không xê dịch, JavaScript trước khi dùng được dưới 185 KB. Thêm tính năng mà vượt 200 KB thì xem lại.
