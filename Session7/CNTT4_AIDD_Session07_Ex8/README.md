## Cấu trúc thư mục nộp bài
- `docs/specs/equipment-request.md`: Bản spec gốc đã được chị Linh duyệt (chép nguyên văn, **không sửa trong lúc làm**).
- `docs/plans/equipment-request.md`: Kế hoạch triển khai theo thứ tự **Dữ liệu → API → Màn hình** đã được duyệt và chỉnh sửa trước khi viết code, kèm mục **Câu hỏi ghi lại cho chị Linh**.
- `server/db.js` (**Task 1 — Đã làm & kiểm đạt**): Thêm cột `equipment TEXT NOT NULL DEFAULT '[]'` kèm migration `ALTER TABLE` an toàn, giữ nguyên 3 lịch gốc trong `server/data.db`.
- `server/index.js` (**Task 2 — Đã làm & kiểm đạt**): Cập nhật `GET /api/bookings`, `POST /api/bookings` (kiểm tra hợp lệ & từ chối thiết bị ngoài 3 loại bằng HTTP 400, chuẩn hóa thứ tự `['Máy chiếu', 'Micro', 'Bảng trắng']`), và `PATCH /api/bookings/:id/reschedule` (giữ nguyên thiết bị sang lịch mới).
- `src/`: Giữ nguyên 3 màn cũ (**Phòng họp**, **Đặt phòng**, **Lịch của tôi**) vì Bài 08 chỉ thực hiện hai task đầu và kiểm hồi quy cả 3 màn cũ còn chạy bình thường.
- `ai-log.md`: Nhật ký giao việc theo đúng mẫu `templates/ai-log.md` kèm bảng kiểm từng task.
- `evidence/`: 5 ảnh chụp bằng chứng gồm kiểm Task 1 (DB migration), kiểm Task 2 (6 ca API + `show:bookings`), và 3 màn hình cũ chạy bình thường trên `http://localhost:5190`.

## Bảng tự kiểm hai task đầu

| Task | Cách kiểm | Bạn đã làm gì | Thấy gì | Đạt? |
|---|---|---|---|---|
| 1 (Dữ liệu) | Tạo sẵn `server/data.db` bản cũ → sửa `server/db.js` → chạy `npm run show:bookings` 2 lần (kiểm `ALTER TABLE` & idempotent) + `PRAGMA table_info(bookings)` | Chạy `show:bookings` trước & sau khi sửa `server/db.js` (2 lần) và kiểm `PRAGMA table_info(bookings)` | 3 lịch gốc (`id=1,2,3`) còn nguyên với `equipment='[]'`, chạy lần 2 không lỗi, schema có cột `equipment TEXT NOT NULL DEFAULT '[]'` | Đạt |
| 2 (API) | Kiểm 6 ca API (`GET` lịch cũ, `POST` không gửi `equipment`, `POST` `["Micro","Máy chiếu"]`, `POST` `["Tivi"]` & sai kiểu → 400, `PATCH reschedule` giữ thiết bị), `show:bookings`, `npm run build` và mở đủ 3 màn cũ tại `http://localhost:5190` | Chạy `server/index.js`, gửi đủ 6 request kiểm thử, chạy `show:bookings`, `npm run build`, rồi mở 3 màn Phòng họp / Đặt phòng / Lịch của tôi trên trình duyệt | Tất cả 6 ca API trả đúng mã & payload (từ chối `"Tivi"` không chèn DB, `reschedule` giữ nguyên `["Máy chiếu","Micro"]`), 3 lịch gốc nguyên vẹn, 3 màn cũ tải và hiển thị bình thường không lỗi | Đạt |

## Chạy kiểm thử nhanh
```powershell
npm install
npm run show:bookings
npm run server
npm run dev
```
Mở `http://localhost:5190` để kiểm tra cả 3 màn cũ (`Phòng họp`, `Đặt phòng`, `Lịch của tôi`).
