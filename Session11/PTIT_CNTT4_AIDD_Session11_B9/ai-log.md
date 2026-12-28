# AI Log

- **Bài tập:** `[Nâng cao] Dọn máy chủ mà không đổi hành vi` (`ex09/app`)
- **Mục tiêu:** Thêm test giữ hành vi cho API trước khi tách phần xử lý lịch đặt từ `server/index.js` sang `server/bookings.js`.

## Nhật ký thực hiện

1. **Khởi tạo Git & kiểm tra baseline:**
   - Kiểm tra `ex09` và `ex09/app`: ban đầu chưa có `.git`. Đã chạy `git init` trong `ex09/app` và tạo commit baseline `a27b465`.
   - Chạy `npm test`: 9/9 test ban đầu pass.
2. **Rà soát hành vi chưa được test & kiểm chứng lỗ hổng:**
   - Liệt kê 11 hành vi API chưa được bộ test cũ canh.
   - Thử làm hỏng bộ lọc `owner` trong `GET /api/bookings` -> chạy `npm test` vẫn pass 9/9 -> khôi phục lại.
3. **Bổ sung test giữ hành vi & kiểm tra Đỏ/Xanh:**
   - Thêm 4 test mới vào `tests/booking-basics.test.js` (lọc `owner`, `GET /api/rooms?date=...` bỏ qua `cancelled`, `skipConflicts=true`, `scope=following`).
   - Làm hỏng từng phần tương ứng trong `server/index.js` để xác nhận từng test đều báo đỏ đúng chỗ, sau đó khôi phục (13/13 pass).
   - Commit bộ test mới (`1efdcbd`).
4. **Tách `server/bookings.js` & kiểm chứng:**
   - Tách `listBookings`, `createBooking`, `cancelBooking`, `handleBookingRoutes` và các helper thời gian sang `server/bookings.js`.
   - `server/index.js` chỉ giữ routing tĩnh, `/api/health`, `/api/rooms`, và gọi `handleBookingRoutes`.
   - Chạy `npm test`: 13/13 pass; `git diff --stat -- tests` trống.
   - Lưu kết quả test vào `evidence/test-results.txt`.
5. **Kiểm tra giao diện 3 màn hình:**
   - Đã cài đặt dependencies (`npm install`) và chạy backend (`5191`) + frontend (`5190`).
   - Browser subagent gặp lỗi chưa bật Chrome Remote Debugging (`DevToolsActivePort` không tồn tại), cần người dùng bật `chrome://inspect/#remote-debugging` để chụp 3 ảnh màn hình vào `evidence/`.
