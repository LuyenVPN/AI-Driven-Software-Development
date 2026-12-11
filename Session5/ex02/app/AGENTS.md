# Quy ước dự án — Ứng dụng đặt phòng họp

## 1. Kiến trúc & Lệnh chạy

- Backend: Node.js (`node:http`, `node:sqlite`) tại `server/index.js` (cổng `5191`), khởi tạo CSDL SQLite tại `server/db.js` (`server/data.db`).
- Frontend: React + Vite tại `src/` (cổng `5190`, proxy `/api` sang `http://localhost:5191`).
- Lệnh kiểm tra dữ liệu bảng `bookings`: `npm run show:bookings`.

## 2. Quy ước dữ liệu (Soft-Delete bắt buộc)

- Bảng `bookings` trong `server/db.js` phải có cột `cancelled_at TEXT DEFAULT NULL`.
- Nếu tệp `server/data.db` đã tồn tại nhưng chưa có cột `cancelled_at`, phải kiểm tra schema (ví dụ `PRAGMA table_info(bookings)`) và tự động chạy `ALTER TABLE bookings ADD COLUMN cancelled_at TEXT` để bảo toàn dữ liệu cũ.
- **Không được dùng `DELETE FROM bookings`** khi hủy lịch. Mọi lịch đã hủy phải được giữ nguyên dòng dữ liệu trong bảng `bookings` và ghi thời điểm hủy theo chuẩn ISO 8601 UTC (`new Date().toISOString()`) vào cột `cancelled_at` để kế toán tra cứu lại.

## 3. Quy ước API (`server/index.js`)

- **Hủy lịch**: `PATCH /api/bookings/:id/cancel` (không dùng `DELETE /api/bookings/:id`).
  - Chỉ cập nhật bản ghi có `id = ? AND cancelled_at IS NULL`, đặt `cancelled_at = new Date().toISOString()`.
  - Thành công: trả về HTTP `200` với JSON `{ "ok": true, "cancelledAt": "<ISO timestamp>" }`.
  - Không tìm thấy bản ghi hoặc lịch đã hủy trước đó: trả về HTTP `404` với JSON `{ "error": "Không tìm thấy" }`.
- **Xem danh sách lịch**: `GET /api/bookings` (có hoặc không có tham số `?owner=...`).
  - Chỉ trả về các lịch còn hiệu lực (`b.cancelled_at IS NULL`), sắp xếp theo `b.date ASC, b.start_time ASC`.
  - Lịch đã hủy tuyệt đối không xuất hiện trong kết quả trả về.
- **Đặt lịch mới**: `POST /api/bookings`.
  - Dữ liệu thiếu hoặc `endTime <= startTime`: trả về HTTP `400` với `{ "error": "Thông tin chưa hợp lệ" }`.
  - Kiểm tra trùng khung giờ **chỉ xét các lịch chưa hủy** (`cancelled_at IS NULL`): nếu trùng trả về HTTP `409` với `{ "error": "Phòng đã có người đặt trong giờ này" }`.
  - Khung giờ của một lịch đã hủy (`cancelled_at IS NOT NULL`) phải đặt lại được và trả về HTTP `201`.

## 4. Quy ước giao diện (`src/`)

- Mọi nhãn hiển thị và thông báo lỗi dùng tiếng Việt, tái sử dụng class CSS trong `src/styles.css`.
- Chức năng hủy lịch trong `src/MyBookings.jsx` phải gọi `PATCH /api/bookings/${id}/cancel` (không gọi `DELETE`), giữ bước xác nhận trước khi hủy và gỡ mục đã hủy khỏi danh sách trên UI khi API trả về `200`.

## 5. Danh sách kiểm tra sau khi sửa chức năng hủy

Mọi thay đổi liên quan đến hủy lịch chỉ được coi là hoàn thành khi đã kiểm chứng đủ 3 tiêu chí sau:

1. **Không mất dữ liệu**: Sau khi hủy một lịch, chạy `npm run show:bookings` phải thấy dòng đó vẫn còn trong bảng `bookings` và cột `cancelled_at` có giá trị thời gian hợp lệ (không `null`).
2. **Ẩn khỏi danh sách**: Gọi `GET /api/bookings` (và xem tab "Lịch của tôi") không còn thấy lịch đã hủy.
3. **Đặt lại được khung giờ**: Gọi `POST /api/bookings` (hoặc đặt trên UI) với cùng `roomId`, `date`, `startTime`, `endTime` của lịch vừa hủy phải thành công (HTTP `201`).
