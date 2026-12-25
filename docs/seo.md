# SEO và chia sẻ link

Mỗi trang tự có tiêu đề, mô tả, địa chỉ chính thức, cặp ngôn ngữ (`hreflang`), ảnh chia sẻ và dữ liệu có cấu trúc. Thêm sản phẩm hay bài viết là có đủ, không phải khai gì thêm.

| Phần                   | Ở đâu                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Thẻ đầu trang          | `pageMeta` trong `src/shared/lib/seo.ts`                                                                  |
| Dữ liệu có cấu trúc    | cùng file: Organization, WebSite, Product, BlogPosting, BreadcrumbList, ItemList, FAQPage                 |
| Ảnh chia sẻ 1200x630   | `scripts/build-og.ts` vẽ vào `public/og/`, tự chạy trong `npm run build:next`, chỉ vẽ lại tấm có thay đổi |
| Sitemap, robots        | `/sitemap.xml`, `/robots.txt`                                                                             |
| RSS                    | `/feed/vi.xml`, `/feed/en.xml`                                                                            |
| Tóm tắt cho công cụ AI | `/llms.txt`                                                                                               |

Lưu ý:

- Web mở cho Google (`indexable: true` trong `src/shared/config/site.ts`). Muốn đóng cả web thì đổi thành `false`.
- Trang của món còn `"demo": true` mang thẻ `noindex` và không nằm trong sitemap, `llms.txt`: Google không nên đưa khách tới món shop chưa bán. Bỏ `demo` là món đó tự lên. Muốn cho hàng mẫu lên luôn thì đổi `indexSamples`.
- Thẻ đánh giá ví dụ không bao giờ được đưa vào dữ liệu có cấu trúc.
- `SITE_URL` phải là tên miền thật lúc build, nếu không link trong sitemap và ảnh chia sẻ sẽ sai.
- Điểm sao chỉ được đưa vào dữ liệu Product khi có đánh giá thật.
- Google đã bỏ phần hiện câu hỏi mở rộng cho FAQPage; giữ dữ liệu này để máy đọc hiểu trang, đừng kỳ vọng kết quả tìm kiếm to hơn.
- Link đã chia sẻ trên Zalo, Facebook mà ảnh cũ còn lưu: dán link vào công cụ [Sharing Debugger](https://developers.facebook.com/tools/debug/) của Facebook rồi bấm lấy lại.

Sau khi có tên miền: xác nhận với Google Search Console, gửi `/sitemap.xml`, và khai Google Business Profile nếu có địa chỉ nhận khách.
