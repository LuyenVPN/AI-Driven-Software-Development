# Bàn giao — Chức năng đổi giờ lịch đặt phòng (`ex06/app`)

## 1. Mục tiêu

Hoàn thiện chức năng **đổi giờ** (`PATCH /api/bookings/:id/reschedule`) sao cho vẫn giữ đầy đủ lịch sử lịch cũ cho lễ tân/kế toán tra cứu, đồng thời đảm bảo không bị trùng giờ với các lịch đang hiệu lực khác và không làm mất lịch cũ nếu đổi sang giờ bị trùng.

## 2. Đã xong

- **CSDL (`server/db.js`)**: Bảng `bookings` đã có sẵn cột `cancelled_at TEXT` (và tự động `ALTER TABLE` nếu CSDL cũ chưa có).
- **API hiện có (`server/index.js`)**:
  - `GET /api/rooms`, `GET /api/bookings` (đã lọc `b.cancelled_at IS NULL`), `POST /api/bookings` (đã kiểm tra trùng trên `cancelled_at IS NULL`), `PATCH /api/bookings/:id/cancel` (đã dùng soft-delete ghi `cancelled_at`).
  - `PATCH /api/bookings/:id/reschedule` đã nhận `{ startTime, endTime }`, kiểm tra hợp lệ (`400`), kiểm tra tồn tại (`404`), kiểm tra trùng giờ (`409`).
- **Giao diện (`src/MyBookings.jsx`)**: Form đổi giờ đã hoàn chỉnh, gọi `PATCH /api/bookings/${id}/reschedule` và thay thế phần tử tương ứng trong state bằng `result.booking`, đồng thời hiển thị lỗi từ API (ví dụ lỗi trùng giờ `409`).

## 3. Còn lại (vấn đề đang lỗi)

- Trong `server/index.js` (dòng xử lý `PATCH /api/bookings/:id/reschedule`), code hiện tại đang chạy:
  `UPDATE bookings SET start_time = ?, end_time = ? WHERE id = ?`
  Cách làm này **ghi đè trực tiếp lên dòng cũ**, làm mất hoàn toàn lịch sử khung giờ ban đầu (ví dụ lịch `09:00–10:00` biến mất sau khi đổi sang `10:00–11:00`).

## 4. Quyết định đã chốt (nghiệp vụ bắt buộc)

- **Chị Linh đã chốt**: Khi đổi giờ một lịch đặt phòng, **tuyệt đối không sửa đè `start_time`/`end_time` của dòng cũ**. Thay vào đó phải:
  1. **Đánh dấu hủy dòng cũ**: cập nhật `cancelled_at = new Date().toISOString()` cho dòng cũ (`id` ban đầu), giữ nguyên `start_time`, `end_time` và các thông tin cũ để tra cứu lịch sử.
  2. **Tạo một dòng mới** trong bảng `bookings` với cùng `room_id`, `owner`, `title`, `date`, dùng `start_time`, `end_time` mới và `cancelled_at = NULL`.
- **Xử lý trùng giờ & tính toàn vẹn dữ liệu**:
  - Phải kiểm tra hợp lệ (`400`), tồn tại lịch chưa hủy (`404`), và trùng giờ (`409`, xét `room_id = existing.room_id AND date = existing.date AND cancelled_at IS NULL AND id != existing.id AND start_time < endTime AND end_time > startTime`) **trước khi** hủy dòng cũ.
  - Nếu đổi sang giờ bị trùng (`409`): **không được hủy dòng cũ** và **không được tạo dòng mới**; dòng cũ vẫn giữ nguyên `cancelled_at = NULL` và khung giờ cũ.
  - Thao tác đánh dấu hủy dòng cũ + tạo dòng mới nên bọc trong transaction SQLite (`BEGIN` / `COMMIT`, `ROLLBACK` khi lỗi) để tránh tình trạng mất đồng bộ.
- **Định dạng phản hồi API**:
  - Thành công trả về HTTP `200` với `{ ok: true, booking }` trong đó `booking` là **bản ghi mới vừa tạo** (có `id` mới, `startTime`, `endTime` mới theo định dạng `BOOKING_SELECT`) để `src/MyBookings.jsx` cập nhật đúng `id` mới trên giao diện mà không làm hỏng nút Hủy/Đổi giờ tiếp theo.

## 5. Bước tiếp

1. Sửa handler `PATCH /api/bookings/:id/reschedule` trong `server/index.js` theo đúng quyết định ở mục 4:
   - Giữ nguyên kiểm tra `400`, `404`, `409` trước khi ghi CSDL.
   - Thực hiện trong transaction: `UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL`, sau đó `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)` và lấy `lastInsertRowid`.
   - Truy vấn lại bản ghi mới bằng `BOOKING_SELECT WHERE b.id = ?` và trả về `200` `{ ok: true, booking }`.
2. Kiểm tra lại `src/MyBookings.jsx` xem việc nhận `result.booking` có `id` mới hoạt động mượt mà (cập nhật danh sách, đổi giờ tiếp hoặc hủy lịch mới bằng `id` mới không bị lỗi).

## 6. Cách kiểm

Chạy server (`node server/index.js`, cổng `5191`) trên CSDL sạch (xóa `server/data.db` nếu cần) và kiểm tra đủ các trường hợp sau:

1. **Đổi giờ hợp lệ**:
   - Gọi `PATCH /api/bookings/1/reschedule` với `{ "startTime": "10:00", "endTime": "11:00" }`.
   - Kỳ vọng: HTTP `200`, `booking.id` là ID mới (`4`), `startTime: "10:00"`, `endTime: "11:00"`.
   - Chạy `npm run show:bookings`: số dòng tăng từ `3` lên `4`; dòng `id = 1` vẫn giữ `09:00–10:00` và có `cancelled_at` khác `null`; dòng `id = 4` có `10:00–11:00` và `cancelled_at = null`.
   - Gọi `GET /api/bookings`: chỉ thấy dòng mới `id = 4` (không thấy dòng cũ `id = 1`).
2. **Đổi sang giờ bị trùng**:
   - Tạo thêm một lịch khác cùng Phòng Sen (`roomId = 1`), ngày `2026-12-14`, giờ `14:00–15:00` (hoặc dùng lịch trùng sẵn).
   - Gọi `PATCH /api/bookings/4/reschedule` sang khung giờ trùng `14:30–15:30`.
   - Kỳ vọng: HTTP `409` với `{ "error": "Phòng đã có người đặt trong giờ này" }`.
   - Chạy `npm run show:bookings`: số dòng **không tăng**, dòng `id = 4` vẫn giữ nguyên `10:00–11:00` và `cancelled_at = null` (không bị hủy nhầm).
3. **Khung giờ cũ đặt lại được**:
   - Gọi `POST /api/bookings` đặt Phòng Sen (`roomId = 1`), ngày `2026-12-14`, `09:00–10:00` (giờ cũ của `id = 1` đã bị hủy).
   - Kỳ vọng: HTTP `201` (vì dòng `id = 1` đã có `cancelled_at`).
