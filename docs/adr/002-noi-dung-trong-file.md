# 002. Nội dung nằm trong file JSON và Markdown

Ngày 2026-12-25. Đang áp dụng.

**Bối cảnh.** Shop mới mở, vài chục món, một người sửa. Trang quản trị và cơ sở dữ liệu lúc này là việc thừa.

**Chọn.** File trong `src/content`, zod kiểm tra lúc build, chỉ tầng `data` được đọc.

**Đổi lại.** Sửa giá phải sửa file và build lại. Khi việc này phiền thì thêm trang quản trị với D1, chỉ phải đổi tầng `data`.
