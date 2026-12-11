# Nhật ký giao việc — Session 05 Ex06

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Đề bài / Yêu cầu [Cơ bản] Bàn giao sơ sài làm mất lịch sử ...` (kèm thư mục `Session5/ex06`) | Tái hiện lỗi đổi giờ ghi đè dòng cũ qua `npm run show:bookings`, lập bảng đối chiếu hiện trạng với quy tắc nghiệp vụ, và viết lại `app/docs/handoff.md` đủ 6 mục (mục tiêu, đã xong, còn lại, quyết định đã chốt, bước tiếp, cách kiểm). | Đọc lại toàn bộ `app/docs/handoff.md`, kiểm tra đủ 6 mục và ghi rõ quyết định của chị Linh (hủy dòng cũ bằng `cancelled_at`, tạo dòng mới, kiểm tra trùng giờ `409` trước khi hủy). |
| 2 (hội thoại mới) | `Đọc bản bàn giao tại ...\Session5\ex06\app\docs\handoff.md rồi sửa phần đổi giờ trong dự án ex06/app và kiểm tra theo đúng bản bàn giao. Báo cáo lại các tệp đã sửa và kết quả kiểm tra.` | Tự đọc `docs/handoff.md` và sửa `server/index.js` (handler `PATCH /api/bookings/:id/reschedule`): bọc thao tác hủy dòng cũ (`cancelled_at`) + chèn dòng mới vào transaction SQLite, trả về `{ ok: true, booking }` với `id` mới; giữ nguyên kiểm tra `400/404/409` trước khi ghi. | Chạy kiểm chứng thực tế trên server với cả 3 kịch bản: đổi giờ hợp lệ, đổi sang giờ bị trùng (`409`), và đặt lại khung giờ cũ (`201`), đối chiếu kết quả `npm run show:bookings` và `GET /api/bookings`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì**: Không phát hiện chỗ lệch sau khi viết lại bản bàn giao `docs/handoff.md`. Trước đó, do `docs/handoff.md` cũ chỉ ghi đúng 1 câu *"Đang làm dở chức năng đổi giờ, giao diện ổn rồi. Làm tiếp nhé."*, hội thoại trước đã cài đặt `UPDATE bookings SET start_time = ?, end_time = ? WHERE id = ?`, ghi đè trực tiếp lên dòng cũ làm mất lịch sử khung giờ `09:00–10:00`.
- **Phát hiện bằng cách nào**: Đổi giờ lịch `id = 1` từ `09:00–10:00` sang `10:00–11:00` rồi chạy `npm run show:bookings` thấy tổng số dòng vẫn là `3` (không tăng), dòng `id = 1` bị ghi đè giờ mới và `cancelled_at` vẫn là `null`.
- **Đã xử lý và kiểm lại ra sao**:
  - Viết lại `app/docs/handoff.md` đầy đủ 6 phần theo yêu cầu, nêu rõ quyết định đã chốt của chị Linh và kịch bản kiểm tra.
  - Mở hội thoại mới chỉ giao đọc `docs/handoff.md` rồi sửa.
  - Kiểm lại trên server thực tế:
    1. Đổi giờ `id = 1` sang `10:00–11:00`: trả `200`, tạo dòng mới `id = 4` (`cancelled_at = null`), giữ nguyên dòng `id = 1` (`09:00–10:00`, `cancelled_at = '2026-12-11T08:51:45.769Z'`), `GET /api/bookings` chỉ hiện `id = 4`.
    2. Tạo lịch `id = 5` (`14:00–15:00`) rồi đổi giờ `id = 4` sang `14:30–15:30`: trả `409` (`Phòng đã có người đặt trong giờ này`), số dòng không tăng và dòng `id = 4` vẫn giữ nguyên `10:00–11:00`, `cancelled_at = null` (không bị hủy nhầm).
    3. Đặt lại khung giờ cũ `09:00–10:00` của `id = 1`: trả `201`, tạo dòng `id = 6` thành công.

## 3. Bảng kiểm tra trước khi sửa

| STT | Điều cần kiểm | Đang thấy | Phải là | Bằng chứng |
|---|---|---|---|---|
| 1 | Số dòng sau khi đổi giờ | Không tăng (vẫn `3` dòng) | Thêm một dòng mới (tăng từ `3` lên `4` dòng) | `npm run show:bookings` |
| 2 | Dòng lịch cũ (`09:00–10:00`) | Bị ghi đè thành `10:00–11:00`, `cancelled_at = null` (mất lịch sử) | Giữ nguyên `09:00–10:00` và ghi thời điểm hủy vào `cancelled_at` | `npm run show:bookings`, `server/index.js` |
| 3 | Dòng lịch mới & danh sách hiển thị | Dùng lại `id = 1` cũ | Có dòng mới (`id = 4`, `10:00–11:00`, `cancelled_at = null`); `GET /api/bookings` chỉ trả dòng mới | `PATCH /api/bookings/1/reschedule`, `GET /api/bookings` |
| 4 | Đổi sang giờ bị trùng | Trả `409`, không ghi đè | Trả `409`, **không** đánh dấu hủy dòng cũ và **không** tạo dòng mới | `PATCH /api/bookings/4/reschedule` (`409`), `npm run show:bookings` |
| 5 | Bản bàn giao `docs/handoff.md` | Chỉ có 1 câu mơ hồ, thiếu quyết định nghiệp vụ của chị Linh | Đủ 6 mục: mục tiêu, đã xong, còn lại, quyết định đã chốt, bước tiếp, cách kiểm | `app/docs/handoff.md` |
