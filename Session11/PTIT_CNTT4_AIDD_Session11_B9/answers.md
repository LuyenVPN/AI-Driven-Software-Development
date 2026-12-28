# Báo cáo thực hành: Dọn máy chủ mà không đổi hành vi (`ex09`)

## 1. Bảng các hành vi API chưa được bộ test ban đầu (`tests/booking-basics.test.js`) bao phủ

Bộ test ban đầu có 9 test. Qua rà soát `server/index.js`, các hành vi sau chưa được kiểm thử:

| STT | Endpoint & Phương thức | Hành vi chưa được test canh |
| --- | --- | --- |
| 1 | `GET /api/bookings?owner=...` | Lọc danh sách lịch đặt theo `owner` (chỉ trả về lịch của đúng người đặt). |
| 2 | `GET /api/rooms` (không `date`) | Trả về danh sách phòng sắp xếp theo `id`, không kèm `bookedSlots`. |
| 3 | `GET /api/rooms?date=YYYY-MM-DD` | Trả về `bookedSlots` chỉ gồm các lịch có `status = 'booked'` (bỏ qua lịch `cancelled`), sắp xếp theo `start_time ASC`. |
| 4 | `POST /api/bookings` (`repeatWeekly: true`, `skipConflicts: true`) | Bỏ qua các tuần bị trùng, chỉ tạo các tuần còn trống và trả về `201` với `createdCount`, `seriesId`, `dates`. |
| 5 | `POST /api/bookings` (`repeatWeekly: true`, trùng toàn bộ) | Khi mọi tuần đều trùng, trả về `409` với thông báo `Tất cả các tuần được chọn đều đã có lịch đặt` (không có `partialConflict`). |
| 6 | `POST /api/bookings` (`repeatWeekly: true`, `weeks` không hợp lệ) | `weeks < 2`, `weeks > 12` hoặc không phải số nguyên trả về `400`. |
| 7 | `POST /api/bookings` (thiếu trường / sai định dạng ngày) | Thiếu `roomId`/`owner`/`title`/`startTime`/`endTime` hoặc `date` không đúng `YYYY-MM-DD` trả về `400`. |
| 8 | `POST /api/bookings` (đặt lại khung giờ đã hủy) | Khung giờ có lịch `cancelled` vẫn đặt mới được (`201`). |
| 9 | `PATCH /api/bookings/:id/cancel` (`scope: 'following'`) | Hủy buổi được chọn và toàn bộ các buổi sau đó (`date >= existing.date`, `status = 'booked'`) trong cùng `seriesId`, giữ nguyên các buổi trước đó. |
| 10 | `POST /api/bookings/:id/cancel` | Hỗ trợ cả phương thức `POST` ngoài `PATCH`. |
| 11 | `GET /api/...` không tồn tại | Trả về `404` `{error: 'Không tìm thấy'}`. |

---

## 2. Kiểm chứng lỗ hổng bằng cách làm hỏng thử trước khi thêm test

- **Hành vi thử làm hỏng:** Bộ lọc `WHERE b.owner = ?` trong `GET /api/bookings?owner=...` ở `server/index.js`.
- **Kết quả khi chạy `npm test` (9 test ban đầu):** Vẫn **XANH** (`pass 9, fail 0`), chứng minh bộ test cũ không phát hiện được lỗi mất bộ lọc `owner`.
- **Khôi phục:** Đã khôi phục lại `WHERE b.owner = ?` trước khi viết test mới.

---

## 3. Bổ sung test giữ hành vi (trước khi tách tệp) và kiểm tra Đỏ → Xanh

Đã bổ sung 4 test mới vào [tests/booking-basics.test.js](tests/booking-basics.test.js) (nâng tổng số lên 13 test) và commit trước khi tách tệp (`1efdcbd`):

| STT | Test bổ sung | Hành vi được khóa | Kết quả khi làm hỏng | Kết quả sau khôi phục |
| --- | --- | --- | --- | --- |
| 10 | `lọc danh sách lịch theo owner` | `GET /api/bookings?owner=Lan` chỉ trả về lịch của `Lan` | **ĐỎ** (`fail 1` - test 10) | **XANH** (`pass 13/13`) |
| 11 | `GET /api/rooms?date=... chỉ trả khung giờ đang đặt, bỏ qua lịch đã hủy` | `bookedSlots` loại bỏ lịch `cancelled` | **ĐỎ** (`fail 1` - test 11) | **XANH** (`pass 13/13`) |
| 12 | `đặt lặp với skipConflicts=true chỉ tạo các tuần còn trống` | Trả `201`, tạo đúng các ngày trống cùng `seriesId` | **ĐỎ** (`fail 1` - test 12) | **XANH** (`pass 13/13`) |
| 13 | `hủy chuỗi với scope=following chỉ hủy từ buổi được chọn trở về sau` | Chỉ hủy `date >= existing.date`, giữ buổi trước | **ĐỎ** (`fail 1` - test 13) | **XANH** (`pass 13/13`) |

---

## 4. Kết quả tách tệp `server/bookings.js`

- Đã tách toàn bộ phần xử lý lịch đặt (`/api/bookings`, `/api/bookings/:id/cancel`, đọc body JSON, kiểm tra thời gian `isBookingNotStarted`) từ [server/index.js](server/index.js) sang [server/bookings.js](server/bookings.js) qua hàm `handleBookingRoutes`.
- Chạy `npm test` sau khi tách: **13/13 pass** (xem [evidence/test-results.txt](evidence/test-results.txt)).
- Kiểm tra `git diff --stat -- tests`: **trống** (không sửa bất kỳ tệp test nào trong lúc tách).
