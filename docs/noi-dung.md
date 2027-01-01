# Sửa nội dung

Sửa xong chạy `npm test`, sai ở đâu máy báo ở đó. Chữ nào khách đọc được cũng viết hai ngôn ngữ: `{ "vi": "…", "en": "…" }`.

## Sản phẩm

File `src/content/products.json`. Chép một món có sẵn rồi sửa là nhanh nhất.

| Trường        | Ý nghĩa                                                                           |
| ------------- | --------------------------------------------------------------------------------- |
| `slug`        | Địa chỉ trang, chữ thường không dấu. Đã chia sẻ link rồi thì đừng đổi             |
| `category`    | `id` trong `categories.json`                                                      |
| `variants`    | Các màu hoặc hình, mỗi loại có danh sách ảnh riêng, ảnh đầu là ảnh chính          |
| `photos`      | Ảnh chung của món: cận cảnh, đặt trong phòng, đóng gói                            |
| `videos`      | Xem phần Video bên dưới                                                           |
| `night`       | Ảnh lúc bật đèn, hiện khi khách xem nền tối. Không có thì `null`                  |
| `sizes`       | Cỡ, giá (đồng), kích thước rộng, sâu, cao (cm), cân nặng (g, chưa cân thì `null`) |
| `leadDays`    | Làm trong bao nhiêu ngày, ít nhất và nhiều nhất                                   |
| `pin`         | Số nhỏ hiện trước ở trang chủ, `null` là không ghim                               |
| `demo`        | `true` là hàng mẫu. Hàng thật thì xóa dòng này                                    |
| `nameService` | In tên, mặc định tắt. Bật: `{ "enabled": true, "extra": 15000, "max": 12 }`       |

Không ghi giá vốn, nhà cung cấp hay thông tin khách vào đây: repo công khai.

## Ảnh

1. Đặt ảnh gốc vào `assets-src/`, tên chữ thường không dấu: `den-nam-3.jpg`. Ảnh dọc 4:5, cạnh ngắn từ 1200px là đẹp.
2. `npm run images`. Máy nén thành nhiều cỡ, xóa vị trí chụp trong ảnh, và **chỉ thêm hoặc thay ảnh trùng tên**, ảnh cũ giữ nguyên.
3. Ghi mã ảnh (tên file bỏ đuôi) vào `variants[].images` hoặc `photos`.

Bỏ hẳn một ảnh: `npm run images -- --remove den-nam-3`.

Ảnh của người khác phải khai trong `image-sources.json` (tác giả, giấy phép, trang gốc) để hiện ở trang Nguồn ảnh. Ảnh tự chụp không cần khai.

**Món có nhiều ảnh:** cứ thêm, không giới hạn. Trang sản phẩm chỉ tải ảnh đang xem và ảnh kế bên, có dải ảnh nhỏ cuộn được, và khung xem lớn vuốt qua từng ảnh. Khách đổi màu thì ảnh của màu đó lên đầu, ảnh chung và video ở sau.

## Video

Mỗi video là một mục trong `videos`, cần ảnh bìa (`poster`, một mã ảnh) và đúng một trong hai:

- `"youtube": "mã 11 ký tự"`: hợp với video dài hơn 30 giây hoặc nặng.
- `"src": "/media/video/ten.mp4"`: hợp với clip ngắn dưới 30 giây. Đặt file trong `public/media/video/`, mỗi file dưới 25 MB (giới hạn của Cloudflare), nên giữ dưới 5 MB.

Video quay bằng điện thoại phải nén trước (cần cài [ffmpeg](https://ffmpeg.org)):

```bash
ffmpeg -i goc.mov -vf "scale=720:-2,fps=30" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart public/media/video/ten.mp4
```

```json
"videos": [{
  "src": "/media/video/ten.mp4", "poster": "ten-bia", "seconds": 12, "date": "2026-12-25",
  "label": { "vi": "Xem đèn lúc bật", "en": "The lamp switched on" }
}]
```

Khách chưa bấm phát thì trang chỉ tải ảnh bìa, nên nhiều video vẫn nhanh.

## Ảnh đầu trang chủ

`hero.json`, đúng 4 dòng: mỗi dòng một ảnh ngang (`image`) và món có trong ảnh (`product`, tên và giá món hiện ở đáy ảnh). Ảnh tự đổi sau mỗi 6 giây theo thứ tự trong file, ảnh đầu là ảnh khách thấy ngay lúc mở trang nên chọn ảnh đẹp nhất. Khung cắt mất phần chữ hay vật thừa thì thêm `"focus": "50% 20%"` (ngang, dọc) để giữ phần đó. Trong 4 ảnh có ảnh mượn thì góc trên tự ghi "Ảnh minh họa".

## Bộ sưu tập

`collections.json`. `season` là khoảng ngày hiện ở trang chủ; trang riêng của bộ thì lúc nào cũng xem được. Web dựng sẵn nên bộ mới lên trang chủ ở lần build kế tiếp.

## Bài viết

Mỗi bài là một cặp file trong `src/content/posts/`: `ten-bai.vi.md` và `ten-bai.en.md`. Chưa có bản tiếng Anh thì bài chỉ hiện ở bản tiếng Việt.

```markdown
---
title: Giữ đồ in 3D bền lâu
slug: giu-do-in-3d-ben-lau
summary: Một hai câu từ 60 đến 200 ký tự, hiện trên Google và khi chia sẻ.
topic: meo
cover: hoa-2
coverAlt: Bông hồng in 3D màu hồng trên tay
date: 2026-12-25
products: hoa-hong-xoan, binh-xoan
---

Đoạn mở đầu.

## Tiêu đề mục

Nội dung, [link](/san-pham), **chữ đậm**, danh sách, bảng.
```

`topic`: `kien-thuc`, `meo` hoặc `tin-tuc`. Mục lục, thời gian đọc, ảnh chia sẻ, RSS và sitemap tự có. Sửa bài cũ thì thêm `updated: năm-tháng-ngày`. Số liệu và tin thị trường phải kèm link nguồn.

## Đánh giá của khách

`reviews.json`, chỉ ghi lời khách thật đã đồng ý cho đăng:

```json
{
  "author": "Tên khách cho hiện",
  "text": { "vi": "…", "en": "…" },
  "stars": 5,
  "date": "2027-01-10",
  "product": "den-dot-tre",
  "channel": "Zalo",
  "photo": null
}
```

Mục có `"sample": true` là thẻ ví dụ: chỉ hiện ở trang chủ, luôn mang nhãn "Ví dụ", và tự ẩn khi có một đánh giá thật hoặc khi không còn hàng mẫu. Đừng bỏ dòng `sample` để biến thẻ ví dụ thành đánh giá thật.

## Chính sách

- **Con số** (số ngày đổi trả, ngày hoàn tiền, tiền cọc, tháng bảo hành đèn, ngày giao): `src/content/terms.json`. Sửa một chỗ, mọi trang chính sách, hỏi đáp, giới thiệu và trang sản phẩm đổi theo.
- **Nội dung**: `src/content/policies/`, mỗi trang một cặp file `.vi.md` và `.en.md` như bài viết. Trong bài viết `{reportDays}` thì web tự thay bằng số trong `terms.json`.
- Bảng tóm tắt ở trang `/chinh-sach`: phần `policy` trong `src/i18n/vi.ts` và `en.ts`.
- Đổi nội dung thì sửa `updated` ở đầu file.
- Gắn công cụ đo lượt xem hoặc form gửi về máy chủ thì phải sửa trang Thông tin khách hàng trước, vì trang đó đang nói web không thu thông tin.

### Con số đã chốt (01/01/2027)

Chủ shop nhờ đối chiếu với các shop in 3D đang bán rồi chốt. Các con số hiện tại giữ nguyên vì nằm trong khoảng chung của thị trường:

| Con số                     | Dozu            | Các shop đã xem                                                                                                                                                                                                                                                                                                |
| -------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Báo lỗi sau khi nhận       | 7 ngày          | 7 ngày ở [Xưởng 3D](https://xuong3d.com/chinh-sach-doi-tra), [THLabs Maker](https://thlabsmaker.com/chinh-sach/doi-tra), [in3d.ai](https://in3d.ai/chinh-sach/doi-tra); 3 ngày ở [GN3D](https://gn3dstudio.com/chinh-sach-bao-hanh); 15 ngày ở [3Dmanufacturer](https://3dmanufacturer.com.vn/warranty-policy) |
| Đổi ý, món có sẵn          | 7 ngày          | 7 ngày ở [Tony Swift](https://tonyswift3d.com/chinh-sach/doi-tra-hoan-tien); phần lớn shop khác không nhận đổi ý                                                                                                                                                                                               |
| Món làm riêng, đổi ý       | Không nhận      | Giống Xưởng 3D, in3d.ai, GN3D                                                                                                                                                                                                                                                                                  |
| Hoàn tiền                  | 7 ngày làm việc | 3 đến 7 ngày làm việc ở THLabs Maker, tối đa 7 ngày làm việc ở Tony Swift                                                                                                                                                                                                                                      |
| Trả lời yêu cầu            | 2 ngày làm việc | Shop lớn ghi 24 giờ. Dozu giữ 2 ngày vì một người làm, hứa được thì mới ghi                                                                                                                                                                                                                                    |
| Đặt cọc món làm riêng      | 50%             | "Ít nhất 50%" ở [SAN3D](https://san3d.vn/chinh-sach), 50% với khách mới ở [In Nhanh Sài Gòn 24H](https://innhanhsaigon24h.com/chinh-sach-ban-hang)                                                                                                                                                             |
| Bảo hành phần điện của đèn | 3 tháng         | 30 ngày ở [ForgeX](https://forgexstudio.com/chinh-sach-bao-hanh)                                                                                                                                                                                                                                               |

Muốn đổi con số nào vẫn phải có chủ shop đồng ý.

## Hỏi đáp, chữ giao diện, trang giới thiệu

- Hỏi đáp: `faq.json`. Câu có `"home": true` hiện thêm ở cuối trang chủ, nên giữ khoảng 5 đến 7 câu.
- Gợi ý trong ô tìm kiếm: `searchIdeas` trong `src/i18n/vi.ts` và `en.ts`.
- Chữ trên nút, tiêu đề, trang Về Dozu, liên hệ: `src/i18n/vi.ts` và `src/i18n/en.ts`.
- Tên shop, khẩu hiệu, link Zalo, Messenger, Instagram, Telegram: `src/shared/config/site.ts`.
