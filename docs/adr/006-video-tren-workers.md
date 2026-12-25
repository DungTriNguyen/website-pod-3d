# 006. Tự trả từng đoạn video trên Workers

Ngày 2026-12-25. Đang áp dụng.

**Bối cảnh.** Safari trên iPhone chỉ phát video khi máy chủ trả từng đoạn (mã 206). Kho file tĩnh của Workers luôn trả cả file ([tài liệu Cloudflare](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)).

**Chọn.** `worker/index.ts` bọc ngoài OpenNext, nhận riêng `/media/video/*` (khai ở `run_worker_first` trong `wrangler.jsonc`) và cắt đúng đoạn được xin.

**Đổi lại.** Mỗi lượt xem video tính là một lượt gọi Worker và đọc cả file vào bộ nhớ, nên giữ file dưới 5 MB. Video dài để YouTube.
