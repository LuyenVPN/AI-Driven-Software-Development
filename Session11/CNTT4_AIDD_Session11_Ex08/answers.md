# Báo cáo điểm dừng Ex08 — Đổi giờ lịch đã đặt (`reschedule`)

## 1. Đã có

### Task 1: Hàm kiểm tra ngày/giờ và unit test
- Triển khai `isBookingNotStarted(booking, current)` và `isValidTimeRange(startTime, endTime)` trong `src/date.js`, đồng thời tái sử dụng `isBookingNotStarted` trong `server/index.js`.
- Viết unit test trong `tests/date.test.js` (5 test cases kiểm tra ngày tương lai, ngày hiện tại trước/đúng/sau giờ bắt đầu, ngày quá khứ, định dạng `HH:MM` và thứ tự `endTime > startTime`).
- Commit Task 1: `ac5c5b2` — `feat: add booking reschedule date validation`.

### Task 2: API `PATCH /api/bookings/:id/reschedule` (kiểm tra đầu vào và trạng thái)
- Triển khai endpoint `PATCH /api/bookings/:id/reschedule` trong `server/index.js`, sử dụng `isValidTimeRange` và `isBookingNotStarted` từ `src/date.js`.
- Xử lý validation và trả về các mã HTTP tương ứng (không làm thay đổi dữ liệu booking):
  - `404`: Không tìm thấy booking (`{"error": "Không tìm thấy lịch đặt"}`).
  - `400`: Giờ bắt đầu hoặc kết thúc sai định dạng `HH:MM`, hoặc giờ kết thúc bằng/trước giờ bắt đầu (`{"error": "Giờ bắt đầu hoặc kết thúc không hợp lệ"}`).
  - `409`: Booking đã hủy (`{"error": "Không thể đổi giờ lịch đã hủy"}`) hoặc đã bắt đầu / đang diễn ra (`{"error": "Không thể đổi giờ lịch đã bắt đầu hoặc đã qua"}`).
  - `501`: Booking hợp lệ, chưa bắt đầu và có khoảng giờ hợp lệ — chưa triển khai lưu giờ mới (`{"error": "Chưa triển khai lưu giờ mới"}`).
- Viết API test trong `tests/reschedule.test.js` (6 test cases cho 404, 400, 409, 501 và xác nhận dữ liệu trong CSDL không đổi).
- Commit Task 2: `61a120c` — `feat: add booking reschedule API validation`.

### Kết quả kiểm thử
- **`npm test`:** Đạt **20/20** test pass (`tests/booking-basics.test.js`: 9, `tests/date.test.js`: 5, `tests/reschedule.test.js`: 6).
- **Self-test thực tế:** Thử nghiệm với booking **ID `4`** (trạng thái `booked`, khung giờ `09:00–10:00`, ngày ở tương lai): gọi `PATCH /api/bookings/4/reschedule` với khoảng giờ mới hợp lệ trả về **HTTP `501`** và dữ liệu booking ID `4` vẫn giữ nguyên `09:00–10:00`, `status: booked`.

---

## 2. Chưa có

- **Task 3:** Kiểm tra trùng lịch với các booking `booked` khác trong cùng phòng, cùng ngày (không tính trùng với chính nó) và lưu giờ mới vào CSDL (HTTP `200`).
- **Task 4:** Giao diện đổi giờ (nút **"Đổi giờ"** trên màn **"Lịch của tôi"** ở `src/MyBookingsView.jsx` và `src/styles.css`).
