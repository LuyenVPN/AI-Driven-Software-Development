# Kế hoạch theo TDD: đổi giờ lịch đã đặt

## Quy tắc

1. Chỉ đổi được lịch đang "Đã đặt" và chưa bắt đầu (giờ của máy chạy máy chủ).
2. Giờ kết thúc phải sau giờ bắt đầu, dạng HH:MM.
3. Giờ mới không được chồng lịch "Đã đặt" khác trong cùng phòng, cùng ngày. Không tính trùng với chính nó.

## Task 1: hai hàm kiểm trong src/date.js

- File sẽ sửa: tests/date.test.js (viết trước), src/date.js, server/index.js (dùng chung hàm).
- Hàm: isBookingNotStarted(booking, current) và isValidTimeRange(startTime, endTime).
- Lệnh kiểm: node --test tests/date.test.js

## Task 2: API PATCH /api/bookings/:id/reschedule, phần kiểm đầu vào

- File sẽ sửa: tests/reschedule.test.js (viết trước), server/index.js.
- Không thấy lịch: 404. Giờ sai: 400. Lịch đã hủy hoặc đã bắt đầu: 409, dữ liệu không đổi.
- Hợp lệ: tạm trả 501 (chưa làm), task 3 mới lưu.
- Lệnh kiểm: node --test tests/reschedule.test.js

## Task 3: kiểm trùng và lưu giờ mới

- File sẽ sửa: tests/reschedule.test.js, server/index.js.
- Chồng lịch khác: 409. Chồng chính giờ cũ, trùng lịch đã hủy hoặc phòng khác: 200.
- Lệnh kiểm: npm test

## Task 4: nút "Đổi giờ" trên màn "Lịch của tôi"

- File sẽ sửa: src/MyBookingsView.jsx, src/styles.css.
- Nút chỉ hiện ở lịch "Đã đặt" và chưa bắt đầu. Lỗi từ máy chủ hiện trong hộp thoại.
- Lệnh kiểm: npm test, npm run build, rồi bấm thử trên trình duyệt.
