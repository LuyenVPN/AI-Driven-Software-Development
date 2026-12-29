# Kế hoạch tính năng: Quy tắc từ chối khi hủy lịch (`cancel-booking-rules`)

## 1. Bối cảnh và mục tiêu

Ứng dụng `Đặt phòng họp` (bản `0.1`, khởi tạo từ `starter-booking-app`) đã có chức năng hủy lịch (đổi trạng thái sang `Đã hủy`, hỗ trợ hủy đơn và hủy các buổi còn lại trong chuỗi lặp). Tuy nhiên, API hủy lịch `PATCH /api/bookings/:id/cancel` hiện tại chưa kiểm tra các quy tắc nghiệp vụ từ chối:

- Vẫn trả `200 OK` khi hủy lại một lịch đã ở trạng thái `Đã hủy`.
- Vẫn cho phép hủy một lịch đã bắt đầu (hoặc đã diễn ra trong quá khứ).

Ở bản `0.2`, bổ sung hai quy tắc từ chối khi hủy lịch:
1. **Không hủy lịch đã hủy.**
2. **Không hủy lịch đã bắt đầu.**

---

## 2. Tiêu chí nghiệm thu (Acceptance Criteria)

### AC1 — Hủy lịch chưa bắt đầu thành công (Trường hợp hợp lệ)
- **Làm gì:** Đặt một lịch trong tương lai (ví dụ `Phòng Sen`, tiêu đề `Họp kế hoạch Q1`, ngày `10/06/2099`, giờ `09:00–10:00`). Vào `Lịch của tôi`, bấm `Hủy lịch` → `Xác nhận hủy` (hoặc gọi `PATCH /api/bookings/:id/cancel` với `{ "scope": "single" }`).
- **Thấy gì:** API trả `200 OK` với `status: "cancelled"`, `cancelledIds: [id]`. Thẻ trên `Lịch của tôi` chuyển nhãn sang `Đã hủy` (không bị xóa, tải lại trang vẫn còn), nút `Hủy lịch` biến mất, và khung giờ `09:00–10:00` ngày `10/06/2099` ở `Phòng họp` trống trở lại để đặt mới.

### AC2 — Từ chối hủy lịch đã hủy (Trường hợp bị từ chối 1)
- **Làm gì:** Với lịch đã ở trạng thái `Đã hủy` (ví dụ lịch vừa hủy ở AC1), gửi lại `PATCH /api/bookings/:id/cancel` với `{ "scope": "single" }` hoặc `{ "scope": "following" }`.
- **Thấy gì:** API từ chối với mã `409 Conflict` và JSON `{ "error": "Lịch này đã được hủy trước đó" }`. Bản ghi trong CSDL vẫn giữ trạng thái `cancelled`, không có buổi nào khác bị thay đổi ngoài ý muốn.

### AC3 — Từ chối hủy lịch đã bắt đầu hoặc đã qua (Trường hợp bị từ chối 2)
- **Làm gì:** Với một lịch có thời điểm bắt đầu nhỏ hơn hoặc bằng thời điểm hiện tại (ví dụ lịch seed của bản 0.1 `Họp nhóm tuần` ngày `14/12/2026` lúc `09:00–10:00`, hoặc lịch ở ngày `15/01/2020`, hoặc lịch có `startTime === now`), bấm `Hủy lịch` → `Xác nhận hủy` trên `Lịch của tôi` (hoặc gọi `PATCH /api/bookings/:id/cancel`).
- **Thấy gì:** API từ chối với mã `409 Conflict` và JSON `{ "error": "Không thể hủy lịch đã bắt đầu" }`. Bản ghi trong CSDL vẫn giữ trạng thái `booked`. Trên giao diện `Lịch của tôi`, hộp thoại xác nhận đóng lại, hiển thị thông báo lỗi đỏ `Không thể hủy lịch đã bắt đầu`, và thẻ lịch vẫn giữ trạng thái `Đã đặt`.

### AC4 — Hủy "Các buổi còn lại" trong chuỗi lặp vẫn tuân thủ quy tắc từ chối (Trường hợp bị từ chối 3 & hợp lệ)
- **Làm gì:**
  - (a) Với chuỗi lặp có buổi đang chọn đã bắt đầu (ví dụ ngày `15/01/2020`), gọi `PATCH /api/bookings/:id/cancel` với `{ "scope": "following" }`.
  - (b) Với chuỗi lặp 3 tuần trong tương lai (ví dụ `04/06/2099`, `11/06/2099`, `18/06/2099`), chọn buổi tuần 2 (`11/06/2099`) và chọn `Hủy các buổi còn lại`.
- **Thấy gì:**
  - (a) API trả `409 Conflict` (`Không thể hủy lịch đã bắt đầu`), không buổi nào trong chuỗi bị đổi sang `cancelled`.
  - (b) API trả `200 OK`, tuần 2 và tuần 3 chuyển sang `Đã hủy`, tuần 1 giữ nguyên `Đã đặt`.

### AC5 — Bảo toàn dữ liệu từ bản 0.1
- **Làm gì:** Khởi động bản `0.2` trên cùng cơ sở dữ liệu SQLite (`server/data.db`) đã có dữ liệu từ bản `0.1` (các lịch seed `Họp nhóm tuần` 14/12/2026, `Demo cho khách` 15/12/2026, và mọi lịch đã đặt trước đó).
- **Thấy gì:** Toàn bộ phòng và lịch từ bản `0.1` vẫn hiển thị đầy đủ trên `Phòng họp` và `Lịch của tôi`, không mất dữ liệu, không cần xóa hay tạo lại file `.db`.

---

## 3. Cách giữ nguyên dữ liệu đang có (Bản 0.1 → 0.2)

- Không thay đổi cấu trúc bảng `rooms` và `bookings` trong `server/db.js`, không chạy migration phá hủy dữ liệu.
- Quy tắc từ chối kiểm tra trực tiếp trên các cột sẵn có (`status`, `date`, `start_time`) tại tầng xử lý API (`server/index.js` và module kiểm tra quy tắc thuần túy `server/cancel-rules.js`).
- Định dạng ngày API giữ nguyên `YYYY-MM-DD`, giao diện hiển thị `DD/MM/YYYY` theo `AGENTS.md`.
- Hỗ trợ biến môi trường tùy chọn `APP_NOW` (ISO timestamp, chỉ dùng trong kiểm thử tự động để kiểm biên `startTime === now`); khi chạy thực tế mặc định dùng `new Date()`.

---

## 4. Danh sách các task theo TDD

### Task 1: Từ chối hủy lịch đã hủy (Red 1 → Green 1)
- **Test cần viết (`tests/cancel-rules.test.js`):**
  - `từ chối hủy lịch đã hủy trước đó (scope single)` → mong đợi `409`, `body.error` nêu rõ lịch đã hủy, trạng thái vẫn `cancelled`.
  - `từ chối hủy các buổi còn lại khi lịch đang chọn đã hủy (scope following)` → mong đợi `409`, các buổi khác trong chuỗi không bị ảnh hưởng.
- **Triển khai (Green 1):**
  - Tách logic kiểm tra điều kiện hủy vào `server/cancel-rules.js` và gọi trong `PATCH /api/bookings/:id/cancel` ở `server/index.js`: nếu `existing.status === 'cancelled'` thì trả `409` với `{ error: 'Lịch này đã được hủy trước đó' }`.
- **Cách kiểm trên trình duyệt:**
  - Hủy một lịch tương lai trên `Lịch của tôi` → thẻ đổi sang `Đã hủy` và không còn nút `Hủy lịch`; nếu mở 2 tab cùng lúc và hủy ở tab 1 rồi bấm hủy ở tab 2, tab 2 nhận lỗi `409` từ API.

### Task 2: Từ chối hủy lịch đã bắt đầu (Red 2 → Green 2)
- **Test cần viết (bổ sung vào `tests/cancel-rules.test.js`):**
  - `từ chối hủy lịch trong quá khứ` (ví dụ `2020-01-15 09:00–10:00`) → mong đợi `409`, `body.error` là `Không thể hủy lịch đã bắt đầu`, trạng thái trong CSDL vẫn `booked`.
  - `từ chối hủy lịch đúng thời điểm bắt đầu (biên start === now)` (dùng `APP_NOW` cố định) → mong đợi `409`, trạng thái vẫn `booked`.
  - `từ chối hủy các buổi còn lại khi buổi đang chọn đã bắt đầu (scope following)` → mong đợi `409`, không buổi nào bị hủy.
  - `cho phép hủy lịch chưa bắt đầu (1 phút trước giờ bắt đầu)` → mong đợi `200`, trạng thái chuyển thành `cancelled`.
- **Triển khai (Green 2):**
  - Bổ sung hàm kiểm tra `hasBookingStarted(booking, now)` trong `server/cancel-rules.js` (so sánh `date` + `startTime` với thời điểm hiện tại `getCurrentTime()`).
  - Trong `server/index.js`, lấy thêm `start_time AS startTime` khi truy vấn lịch cần hủy; nếu đã bắt đầu thì trả `409` với `{ error: 'Không thể hủy lịch đã bắt đầu' }`.
- **Cách kiểm trên trình duyệt:**
  - Vào `Lịch của tôi`, bấm `Hủy lịch` → `Xác nhận hủy` trên một lịch đã bắt đầu (như lịch seed `14/12/2026` của bản 0.1) → thấy lỗi `Không thể hủy lịch đã bắt đầu`, thẻ vẫn là `Đã đặt`.

### Task 3: Hiển thị lỗi từ chối hủy rõ ràng trên giao diện `Lịch của tôi`
- **Thay đổi (`src/MyBookingsView.jsx`):**
  - Khi `PATCH /api/bookings/:id/cancel` trả lỗi (`!response.ok`), đóng hộp thoại xác nhận (`setConfirmTarget(null)`), hiển thị thông báo lỗi từ server ở đầu màn `Lịch của tôi`, và tải lại danh sách nếu cần để đảm bảo trạng thái đồng bộ với CSDL.
- **Kiểm tra:**
  - Chạy `npm test` và `npm run build` đều xanh.
  - Kiểm tra trên trình duyệt đủ các tiêu chí AC1–AC5, bao gồm cả kiểm tra dữ liệu bản `0.1` vẫn còn nguyên vẹn và sử dụng được.
