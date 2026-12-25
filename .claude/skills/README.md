# Bộ skill dùng cho dự án

Đã đọc nội dung trước khi thêm. Mỗi skill khóa theo một commit nguồn; muốn cập nhật thì tải lại đúng thư mục, đọc phần khác nhau rồi sửa commit ở đây.

| Skill                | Nguồn                                                                                                        | Giấy phép                            | Dùng khi                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------ | ------------------------------------------- |
| `gsap-core`          | github.com/greensock/gsap-skills `skills/gsap-core` @ `aed9cfd3277740755f6bfc1155c7aa645403b760`             | MIT, `gsap-core/LICENSE-gsap-skills` | Viết chuyển động, easing, giảm chuyển động  |
| `gsap-react`         | cùng nguồn, `skills/gsap-react`                                                                              | như trên                             | Dọn hiệu ứng khi rời trang trong React      |
| `gsap-scrolltrigger` | cùng nguồn, `skills/gsap-scrolltrigger`                                                                      | như trên                             | Hiệu ứng theo tay cuộn, ghim khối           |
| `gsap-performance`   | cùng nguồn, `skills/gsap-performance`                                                                        | như trên                             | Tránh giật, tránh tính lại bố cục           |
| `fragma-ui`          | Viết riêng cho Dozu, dựa trên github.com/minh-kendo25/Fragma-UI @ `f13d59fa2b97dec2d01085c5b13b59404b5c4be0` | MIT, xem `THIRD_PARTY.md`            | Lấy thêm một thành phần từ Fragma UI về web |

Quy tắc trong `AGENTS.md` luôn đứng trên các skill này. Hai điểm hay lệch: dự án không dùng `useGSAP` mà dùng `whenIdle` trong `src/shared/lib/gsap.ts`, và không làm hiệu ứng mờ dần cho mọi khối.
