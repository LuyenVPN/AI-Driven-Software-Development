# Nhật ký giao việc — Session 05 Ex02

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Đề bài / Yêu cầu [Cơ bản] Quy ước chung chung làm mất dữ liệu ...` (kèm thư mục `Session5/ex02`) | Tái hiện lỗi mất dữ liệu khi hủy lịch qua `npm run show:bookings`, lập bảng các dòng mơ hồ/thiếu trong `AGENTS.md` cũ và viết lại `app/AGENTS.md` thành các quy ước kiểm chứng được. | Đọc lại toàn bộ `app/AGENTS.md` mới, đối chiếu đủ 3 quy tắc nghiệp vụ (soft-delete `cancelled_at`, `PATCH /api/bookings/:id/cancel`, ẩn lịch đã hủy & đặt lại được khung giờ). |
| 2 (hội thoại mới) | `Sửa chức năng hủy lịch đặt phòng cho dự án tại ...\Session5\ex02\app theo đúng quy ước trong AGENTS.md của dự án. Sau khi sửa xong, chạy kiểm tra và báo cáo lại những tệp đã thay đổi cùng kết quả kiểm tra.` | Tự đọc `AGENTS.md` mới (không cần nhắc lại quy tắc) và sửa 3 tệp: `server/db.js` (thêm cột `cancelled_at` + migration `ALTER TABLE`), `server/index.js` (đổi sang `PATCH /api/bookings/:id/cancel`, lọc `cancelled_at IS NULL` cho `GET` và `POST`), `src/MyBookings.jsx` (gọi `PATCH /api/bookings/${id}/cancel`). | Chạy kiểm chứng thực tế trên server (`PATCH /api/bookings/1/cancel`, `GET /api/bookings`, `POST /api/bookings` đặt lại khung giờ vừa hủy, `POST` trùng giờ) và kiểm tra bảng dữ liệu bằng `npm run show:bookings`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì**: Không phát hiện chỗ lệch ở lần sửa sau khi cập nhật `AGENTS.md`. Trước đó (ở phiên bản khởi tạo ban đầu với `AGENTS.md` mơ hồ), agent cũ đã dùng `DELETE /api/bookings/:id` và `DELETE FROM bookings WHERE id = ?`, làm mất hoàn toàn dòng lịch sau khi hủy.
- **Phát hiện bằng cách nào**: Hủy lịch `id = 1` rồi chạy `npm run show:bookings` thấy dòng `id = 1` biến mất khỏi bảng `bookings` và bảng không có cột `cancelled_at`.
- **Đã xử lý và kiểm lại ra sao**:
  - Viết lại `app/AGENTS.md` thành các quy ước cụ thể, kiểm được (bảng phân tích bên dưới).
  - Giao sửa ở hội thoại mới không nhắc lại quy tắc, sau đó kiểm đủ 3 quy tắc:
    1. `PATCH /api/bookings/1/cancel` trả `200`, `npm run show:bookings` vẫn còn dòng `id = 1` với `cancelled_at = '2026-12-11T08:46:25.460Z'`.
    2. `GET /api/bookings` trả `200` chỉ gồm `id = 2, 3` (lịch `id = 1` đã ẩn khỏi danh sách).
    3. `POST /api/bookings` đặt lại Phòng Sen (`roomId = 1`), ngày `2026-12-14`, `09:00–10:00` trả `201` (tạo dòng `id = 4` với `cancelled_at = null`); đặt trùng khung giờ đang hiệu lực đó trả `409`.

## 3. Bảng rà soát `AGENTS.md` cũ (không kiểm được / còn thiếu)

| STT | Điều cần kiểm | Đang thấy | Phải là | Bằng chứng |
|---|---|---|---|---|
| 1 | Hủy lịch (soft-delete) | `AGENTS.md` ghi *"Dữ liệu phải an toàn, không làm mất thông tin quan trọng"*; code chạy `DELETE FROM bookings WHERE id = ?`, dòng biến mất khỏi bảng | Bảng `bookings` có cột `cancelled_at`; khi hủy giữ nguyên dòng và ghi thời điểm hủy vào `cancelled_at`, cấm `DELETE` | `npm run show:bookings`, `server/db.js`, `server/index.js` |
| 2 | Endpoint API hủy lịch | `AGENTS.md` ghi *"API viết theo chuẩn REST, xử lý lỗi đầy đủ"*; backend và frontend dùng `DELETE /api/bookings/:id` | Dùng `PATCH /api/bookings/:id/cancel`; trả `200` khi thành công, `404` khi không tìm thấy hoặc đã hủy | `server/index.js`, `src/MyBookings.jsx` |
| 3 | Ẩn lịch đã hủy khỏi danh sách | Thiếu quy tắc trong `AGENTS.md`; `GET /api/bookings` chưa lọc `cancelled_at IS NULL` | `GET /api/bookings` chỉ trả về lịch có `cancelled_at IS NULL` | `server/index.js`, kết quả `GET /api/bookings` |
| 4 | Đặt lại khung giờ đã hủy | Thiếu quy tắc trong `AGENTS.md`; `POST /api/bookings` kiểm tra trùng trên toàn bảng `bookings` | Kiểm tra trùng giờ chỉ xét bản ghi có `cancelled_at IS NULL` để khung giờ đã hủy đặt lại được (`201`) | `server/index.js`, kết quả `POST /api/bookings` |
| 5 | Giao diện & tiêu chí nghiệm thu | `AGENTS.md` ghi *"Giao diện đồng nhất, đẹp và dễ dùng"* và *"Code sạch, dễ bảo trì"* — mơ hồ, không kiểm được | Quy định rõ UI tiếng Việt, tái sử dụng `styles.css`, gọi `PATCH /api/bookings/:id/cancel` và checklist kiểm tra 3 quy tắc | `app/AGENTS.md`, `evidence/verification-log.md` |
