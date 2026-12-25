# Kiểm thử

| Lệnh                                     | Kiểm gì                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`, `npm run lint`      | Kiểu dữ liệu, ranh giới giữa các tầng                                                                              |
| `npm test`                               | Luật lọc, tìm kiếm, soạn tin; dữ liệu đủ hai ngôn ngữ; link trong bài; hàng mẫu còn sót                            |
| `npm run build:next`, `npm run test:e2e` | Trình duyệt thật: các trang ở nhiều cỡ màn hình, nền sáng tối, đổi ngôn ngữ, bộ ảnh, video, tin nhắn, lỗi tiếp cận |

Lần đầu chạy `test:e2e` trên một máy: `npx playwright install chromium`.

Test trình duyệt cần bản build mới nhất. Sửa code xong mà quên build lại thì test đang chấm bản cũ.

Máy không kiểm được: cảm giác vuốt trên iPhone thật, trình duyệt trong app Zalo và Facebook. Trước khi mở bán nên mở web trên một máy iPhone và một máy Android, từ link gửi trong Zalo.
