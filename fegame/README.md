# Game Client Web — Lab 8

Next.js App Router, JavaScript + CSS thuần, gọi Game API Lab 7 (`http://localhost:5080`).

## Lab 8 đã có

- `lib/api.js`: lưu `token/username/role`, `getRole()`, nhánh 403; `lib/format.js`, `lib/bank-demo.js`.
- `components/NavLinks.js`: thanh điều hướng theo vai trò, cập nhật khi đổi route.
- Trang chủ: `ClassStats` + `PackageTable` gọi API công khai, có 3 trạng thái, BE tắt vẫn hiện hero/thế giới.
- `/dang-nhap`: role điều hướng Admin → `/quan-tri`, Player → `/tai-khoan`; đăng ký hiện mã `GA…`.
- `/tai-khoan`: thẻ tài khoản + sao chép mã, đổi mật khẩu, quản lý nhân vật theo `classId`.
- `/nap-tien`: chọn gói, đơn Pending, hướng dẫn chuyển khoản DEMO, lịch sử đơn + hủy.
- `/quan-tri`: 403 đúng cách, 3 tab, duyệt/từ chối đơn, xem tài khoản, xóa nhân vật.

## Test

`npm test` 6/6, `npm run lint` 0 lỗi, `npm run build` OK.
Kiểm thử web `TC-B01`–`TC-B17` trong `screenshots_lab8/`.

## Chạy

```powershell
cmd /c npm run dev
```

Mở `http://localhost:3000`. Không dùng `127.0.0.1` vì CORS chỉ cho `localhost`.

## Nộp bài

Xóa `node_modules`, `.next`, `.env.local` trước khi nén; giữ `.env.example`.
