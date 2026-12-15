# Kế hoạch triển khai: Ghi thiết bị cần chuẩn bị (`equipment-request`)

Tài liệu tham chiếu:
- Spec (không sửa trong lúc làm): `docs/specs/equipment-request.md`
- Quy ước dự án: `AGENTS.md`

Thứ tự triển khai: **Dữ liệu → API → Màn hình**.
Quy tắc kiểm: **Hoàn thành và kiểm đạt Task trước rồi mới làm Task sau.**

> **Ghi chú sau khi duyệt bản nháp kế hoạch (đã sửa trước khi viết code):**
> 1. Bổ sung vào **Task 1 (Cách kiểm)** yêu cầu tạo sẵn `server/data.db` phiên bản cũ (chứa 3 lịch mẫu, chưa có cột `equipment`) *trước khi* sửa `server/db.js` để kiểm chứng thật nhánh `ALTER TABLE` và xác nhận 3 dòng dữ liệu cũ còn nguyên vẹn.
> 2. Sửa **Task 2**: chấp nhận cả `equipment === undefined` lẫn `equipment === null` thành `[]` để tương thích ngược; làm rõ thông báo lỗi tiếng Việt liệt kê đủ 3 thiết bị hợp lệ; trả `{ok: true, id}` ở `POST /api/bookings` (giữ nguyên `ok: true` không phá vỡ màn cũ); bổ sung bước kiểm gọi `POST /api/bookings` không truyền `equipment`, gửi sai kiểu không phải mảng, và kiểm cả 3 màn cũ còn chạy bình thường sau Task 2.

---

## Task 1: Dữ liệu — Bổ sung cột `equipment` cho bảng `bookings`

- **Mục tiêu:** Lưu danh sách thiết bị cần chuẩn bị gắn với từng lịch đặt phòng trong SQLite mà không làm mất hay hỏng các lịch đã có sẵn trong `server/data.db`.
- **Tệp sẽ sửa:**
  - `server/db.js`
- **Chi tiết thay đổi:**
  1. Trong `CREATE TABLE IF NOT EXISTS bookings (...)`, bổ sung cột `equipment TEXT NOT NULL DEFAULT '[]'`.
  2. Bổ sung migration an toàn dựa trên `PRAGMA table_info(bookings)` (tương tự `cancelled_at`): nếu bảng `bookings` đã tồn tại từ trước mà chưa có cột `equipment`, thực thi `ALTER TABLE bookings ADD COLUMN equipment TEXT NOT NULL DEFAULT '[]'`.
  3. Giữ nguyên 3 lịch dữ liệu gốc đã seed (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`); không xóa `server/data.db`, không sửa dữ liệu cũ.
  4. Quy ước định dạng lưu trữ: chuỗi JSON mảng các tên thiết bị hợp lệ theo đúng thứ tự chuẩn `["Máy chiếu", "Micro", "Bảng trắng"]`, mặc định `'[]'`.

- **Cách kiểm (phải đạt trước khi sang Task 2):**
  1. Đảm bảo `server/data.db` đã tồn tại ở cấu trúc cũ (3 lịch gốc, chưa có cột `equipment`) trước khi sửa `server/db.js`.
  2. Sau khi sửa `server/db.js`, chạy:
     ```powershell
     npm run show:bookings
     ```
     Xác nhận:
     - Lệnh chạy không lỗi, hiển thị đủ 3 dòng cũ (`id = 1, 2, 3`) nguyên vẹn thông tin `room_id, owner, title, date, start_time, end_time, cancelled_at`.
     - Xuất hiện cột `equipment` với giá trị `'[]'` ở cả 3 dòng cũ.
  3. Chạy lại `npm run show:bookings` lần 2 để chắc chắn migration chạy lặp lại (idempotent) không báo lỗi `duplicate column name`.
  4. Kiểm tra schema trực tiếp bằng `PRAGMA table_info(bookings)`:
     ```powershell
     node -e "import('./server/db.js').then(({db}) => console.table(db.prepare('PRAGMA table_info(bookings)').all()))"
     ```
     Xác nhận có cột `name: 'equipment'`, `type: 'TEXT'`, `notnull: 1`, `dflt_value: "'[]'"`.

---

## Task 2: API — Xác thực, lưu, trả về và giữ nguyên thiết bị khi đổi giờ

- **Mục tiêu:**
  - `GET /api/bookings` trả về mảng `equipment` cho mọi lịch (kể cả lịch cũ trả `[]`).
  - `POST /api/bookings` kiểm tra hợp lệ `equipment`, chuẩn hóa đúng thứ tự `['Máy chiếu', 'Micro', 'Bảng trắng']`, từ chối mọi tên thiết bị ngoài 3 loại trên (HTTP `400`, không tạo lịch mới), và tương thích khi không gửi trường `equipment`.
  - `PATCH /api/bookings/:id/reschedule` sao chép nguyên `equipment` sang dòng lịch mới khi hủy dòng cũ và trả về `booking` có đủ `equipment`.
- **Tệp sẽ sửa:**
  - `server/index.js`
- **Chi tiết thay đổi:**
  1. Khai báo hằng số thứ tự chuẩn:
     ```js
     const ALLOWED_EQUIPMENT = ['Máy chiếu', 'Micro', 'Bảng trắng'];
     ```
  2. Viết hàm `parseEquipmentInput(input)`:
     - Nếu `input === undefined || input === null`: hợp lệ, trả về `{ok: true, value: []}`.
     - Nếu `!Array.isArray(input)`: không hợp lệ.
     - Kiểm tra mọi phần tử phải là `string` và thuộc `ALLOWED_EQUIPMENT`; nếu có phần tử ngoài danh sách (ví dụ `"Tivi"`), trả `{ok: false, error: 'Thiết bị không hợp lệ. Chỉ chấp nhận: Máy chiếu, Micro, Bảng trắng'}`.
     - Chuẩn hóa thứ tự theo `ALLOWED_EQUIPMENT` và khử trùng lặp: `ALLOWED_EQUIPMENT.filter((item) => input.includes(item))`.
  3. Viết hàm `parseEquipmentColumn(raw)` chuyển chuỗi JSON từ DB thành mảng chuẩn `string[]` (trả `[]` nếu `null`/rỗng/không hợp lệ).
  4. Cập nhật `BOOKING_SELECT` thêm `b.equipment`, và tạo hàm helper `formatBookingRow(row)` để chuyển `row.equipment` thành mảng trước khi trả JSON.
  5. Cập nhật `GET /api/bookings`: map các dòng qua `formatBookingRow`.
  6. Cập nhật `POST /api/bookings`:
     - Gọi `parseEquipmentInput(body.equipment)`; nếu `!parsed.ok`, trả HTTP `400` với `{error: parsed.error}` và không `INSERT`.
     - Lưu `JSON.stringify(parsed.value)` vào cột `equipment`, trả HTTP `201` với `{ok: true, id: Number(inserted.lastInsertRowid)}`.
  7. Cập nhật `PATCH /api/bookings/:id/reschedule`:
     - Truy vấn `existing` lấy thêm cột `equipment`.
     - Khi `INSERT` dòng lịch mới trong transaction, sao chép `existing.equipment ?? '[]'` vào cột `equipment`.
     - Định dạng `booking` bằng `formatBookingRow` trước khi trả `{ok: true, booking}`.

- **Cách kiểm (phải đạt trước khi sang Task 3):**
  1. Khởi động máy chủ API (`npm run server`).
  2. Kiểm tra `GET /api/bookings?owner=Nam`: trả HTTP `200`, 2 lịch cũ của `Nam` vẫn nguyên vẹn và có `equipment: []`.
  3. Kiểm tra `POST /api/bookings` **không gửi trường `equipment`** (tương thích ngược với màn Đặt phòng cũ): trả HTTP `201`, bản ghi lưu `equipment = '[]'`.
  4. Kiểm tra `POST /api/bookings` với `equipment: ["Micro", "Máy chiếu"]` (gửi ngược thứ tự): trả HTTP `201`, gọi `GET /api/bookings` thấy đúng thứ tự `["Máy chiếu", "Micro"]`.
  5. Kiểm tra `POST /api/bookings` với `equipment: ["Tivi"]` (tiêu chí 4) và với kiểu sai `equipment: "Máy chiếu"`: cả hai trả HTTP `400` kèm lời báo tiếng Việt, kiểm tra `npm run show:bookings` xác nhận không có dòng mới nào được thêm.
  6. Kiểm tra `PATCH /api/bookings/:id/reschedule` trên lịch vừa tạo ở bước 4 (tiêu chí 3): trả HTTP `200`, `booking.equipment` vẫn là `["Máy chiếu", "Micro"]`; chạy `npm run show:bookings` xác nhận dòng cũ có `cancelled_at` và dòng mới giữ nguyên `["Máy chiếu","Micro"]`.
  7. Kiểm tra hồi quy: chạy `npm run server` + `npm run dev`, mở `http://localhost:5190` kiểm cả 3 màn cũ (`Phòng họp`, `Đặt phòng`, `Lịch của tôi`) đều tải dữ liệu và hoạt động bình thường không lỗi; kiểm `server/data.db` xác nhận 3 lịch gốc (`id = 1, 2, 3`) còn nguyên vẹn.

---

## Task 3: Màn hình Đặt phòng — Thêm 3 ô đánh dấu thiết bị *(chưa thực hiện trong phạm vi Bài 08)*

- **Mục tiêu:** Thêm 3 ô đánh dấu `Máy chiếu`, `Micro`, `Bảng trắng` (mặc định không chọn) ở màn Đặt phòng và gửi `equipment` lên `POST /api/bookings`.
- **Tệp sẽ sửa:** `src/BookingForm.jsx`, `src/styles.css`
- **Chi tiết thay đổi:**
  1. Khai báo `EQUIPMENT_OPTIONS = ['Máy chiếu', 'Micro', 'Bảng trắng']`, thêm `equipment: []` vào state `form`.
  2. Render 3 checkbox theo đúng thứ tự, cập nhật state theo thứ tự chuẩn, gửi kèm `headers: {'content-type': 'application/json'}` trong `POST /api/bookings`.
  3. Sửa CSS cho `input[type="checkbox"]` (`display: inline-block; width: auto; margin: 0;`) để không bị kéo giãn bởi rule `input, select { width: 100% }`.
- **Cách kiểm:**
  1. Mở màn **Đặt phòng**: thấy đủ 3 ô `Máy chiếu`, `Micro`, `Bảng trắng`, mặc định chưa chọn ô nào, bố cục gọn gàng.
  2. Đặt 1 lịch không chọn thiết bị → kiểm tra request gửi `"equipment": []`.
  3. Đặt 1 lịch chọn `Micro` và `Máy chiếu` → kiểm tra request gửi `"equipment": ["Máy chiếu", "Micro"]`.

---

## Task 4: Màn hình Lịch của tôi — Hiển thị thiết bị trên thẻ lịch *(chưa thực hiện trong phạm vi Bài 08)*

- **Mục tiêu:** Hiển thị `"Cần: ..."` theo đúng thứ tự chuẩn trên thẻ lịch ở "Lịch của tôi"; ẩn dòng này khi không có thiết bị; giữ nguyên hiển thị sau khi đổi giờ.
- **Tệp sẽ sửa:** `src/MyBookings.jsx`, `src/styles.css`
- **Chi tiết thay đổi:**
  1. Chuẩn hóa danh sách thiết bị theo thứ tự `['Máy chiếu', 'Micro', 'Bảng trắng']`; nếu có ít nhất 1 phần tử thì hiển thị `<p className="booking-equipment">Cần: {list.join(', ')}</p>` ngay dưới giờ họp, ngược lại không hiển thị dòng này.
  2. Xác nhận `saveTimeChange` cập nhật thẻ từ `result.booking` giữ nguyên dòng `Cần: ...`.
- **Cách kiểm (đối chiếu đủ 5 tiêu chí trong spec):**
  1. Đặt lịch chọn `Micro` và `Máy chiếu` → thẻ ở "Lịch của tôi" hiện đúng `Cần: Máy chiếu, Micro`.
  2. Đặt lịch không chọn thiết bị → thẻ không có dòng `Cần`.
  3. Đổi giờ lịch ở bước 1 → thẻ mới vẫn hiện `Cần: Máy chiếu, Micro` (cả sau khi tải lại trang).
  4. Gọi API với `"Tivi"` → bị từ chối `400`, không xuất hiện lịch mới.
  5. Các lịch có từ trước vẫn hiển thị bình thường, không có dòng `Cần`.

---

## Câu hỏi ghi lại cho chị Linh (không tự ý sửa spec)

1. **Thông báo lỗi chi tiết khi gửi thiết bị không hợp lệ:** Spec ghi *"Máy chủ từ chối tên thiết bị ngoài ba loại trên"* nhưng chưa chốt nguyên văn câu báo lỗi tiếng Việt và cách xử lý khi client gửi trùng lặp (ví dụ `["Micro", "Micro"]`) hoặc sai kiểu dữ liệu (không phải mảng). Hiện tạm thời từ chối sai kiểu/tên lạ bằng HTTP `400` với câu `"Thiết bị không hợp lệ. Chỉ chấp nhận: Máy chiếu, Micro, Bảng trắng"` và tự khử trùng với phần tử hợp lệ.
2. **Đặt lại (reset) 3 ô đánh dấu sau khi đặt phòng thành công:** Khi thực hiện Task 3, sau khi bấm "Đặt phòng" thành công thì 3 ô chọn thiết bị có nên tự bỏ chọn về mặc định hay giữ nguyên như các trường khác trong form hiện tại?
3. **Trình bày dòng `"Cần: ..."` trên thẻ lịch:** Khi thực hiện Task 4, đặt dòng `"Cần: ..."` ngay bên dưới dòng ngày giờ bằng cỡ chữ phụ giống tên phòng đã đúng ý chị Linh chưa, hay cần thẻ màu (badge) riêng?
