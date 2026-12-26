# Đưa web lên Cloudflare

## Chuẩn bị

- [ ] Hết việc trong danh sách "Trước khi mở bán" ở `README.md`.
- [ ] Tài khoản Cloudflare, tên miền đã trỏ về Cloudflare.

## Cách 1: Cloudflare tự build khi đẩy code lên GitHub

Trong trang quản trị: Workers & Pages, tạo mới, nối repo, rồi điền:

| Ô              | Giá trị                              |
| -------------- | ------------------------------------ |
| Build command  | `npm run build`                      |
| Deploy command | `npx opennextjs-cloudflare deploy`   |
| Biến lúc build | `SITE_URL` = `https://tên-miền-thật` |

## Cách 2: từ máy của bạn

```powershell
$env:SITE_URL = "https://tên-miền-thật"
npm run build
npx opennextjs-cloudflare deploy
```

Dùng `opennextjs-cloudflare deploy`, đừng dùng thẳng `wrangler deploy`: lệnh đầu nạp cả trang dựng sẵn, lệnh sau thì mỗi lượt xem phải dựng lại trang. OpenNext khuyên build trên Linux hoặc WSL; nếu bản build trên Windows lỗi lạ thì dùng cách 1.

## Giới hạn cần nhớ

- Worker sau nén hiện khoảng 1,4 MB, gói miễn phí cho tối đa 3 MB.
- Mỗi file trong `public/` tối đa 25 MB.
- `worker/index.ts` là cửa vào, bọc ngoài OpenNext để iPhone phát được video. Lý do ở `docs/adr/006-video-tren-workers.md`.
- Phần `assets` trong `wrangler.jsonc` phải giữ `"html_handling": "none"` và `"not_found_handling": "none"`. OpenNext bắt buộc vậy khi có `run_worker_first`, thiếu là build trên Cloudflare dừng ngay.

## Quay lại bản cũ

Trong trang quản trị Worker, mục Deployments, chọn bản trước rồi Rollback. Hoặc `npx wrangler rollback`.
