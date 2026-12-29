# Spec: sắp xếp danh sách việc (GET /tasks)

Ngày: 16/12/2026 · Người viết: agent (sau buổi hỏi đáp) · Người duyệt: Nam, chị Linh · Trạng thái: đã duyệt (16/12)
Yêu cầu gốc của chị Linh: "Danh sách việc trên app nên xếp được theo hạn, việc gần hạn lên đầu; cho chọn xếp theo tên nữa. Thêm sắp xếp cho GET /tasks."

## User story
Là người dùng app di động của nhóm, mình muốn xếp danh sách việc theo hạn hoặc theo tên, để thấy việc gấp lên đầu và tìm việc theo tên cho nhanh.

## Tiêu chí chấp nhận
Chạy ở thư mục repo, dữ liệu là `data/tasks.json` hiện có (việc #1 đến #6; việc #4 chưa có hạn). Mỗi tiêu chí: lệnh → mã HTTP → các việc trả về theo thứ tự (hoặc mã lỗi).
1. Xếp theo hạn, hạn sớm trước, việc chưa có hạn ở cuối: `node scripts/try-api.js GET "/tasks?sort=due_date"` → HTTP 200, việc #1, #2, #5, #3, #6, #4.
2. Xếp theo hạn, hạn muộn trước, việc chưa có hạn vẫn ở cuối: `node scripts/try-api.js GET "/tasks?sort=-due_date"` → HTTP 200, việc #6, #3, #5, #2, #1, #4.
3. Xếp theo tên theo thứ tự chữ cái tiếng Việt (Đ sau D, trước G): `node scripts/try-api.js GET "/tasks?sort=title"` → HTTP 200, việc #2, #1, #4, #3, #5, #6.
4. Kết hợp với lọc `done` (app hay gọi kèm): `node scripts/try-api.js GET "/tasks?done=false&sort=due_date"` → HTTP 200, việc #2, #5, #3, #6, #4.
5. Giá trị `sort` không hỗ trợ: `node scripts/try-api.js GET "/tasks?sort=abc"` → HTTP 400, mã `INVALID_QUERY`.
6. `sort` rỗng: `node scripts/try-api.js GET "/tasks?sort="` → HTTP 400, mã `INVALID_QUERY`.
7. `sort` viết hoa: `node scripts/try-api.js GET "/tasks?sort=DUE_DATE"` → HTTP 400, mã `INVALID_QUERY`.
8. Không gửi `sort`: `node scripts/try-api.js GET /tasks` → HTTP 200, việc #1, #2, #3, #4, #5, #6 như hiện nay.
9. Không ảnh hưởng phần cũ: `node scripts/try-api.js GET "/tasks?done=maybe"` → HTTP 400, mã `INVALID_QUERY`; `npm run check` → `Kiểm tên: 0 lỗi.`, test qua hết; `git status --short data/` không in gì.

## Ngoài phạm vi
- Chia trang danh sách.
- Xếp theo nhiều trường cùng lúc, theo người phụ trách; xếp ngược theo tên.
- Lưu lựa chọn xếp của từng người dùng.
- Giao diện nút xếp trên app (việc của Hà).

## Cách xếp đã chốt
- Tham số `sort` nhận ba giá trị: `due_date`, `-due_date`, `title` (dấu trừ là xếp ngược, lời Hà). Giá trị khác, kể cả rỗng hay viết hoa: 400 `INVALID_QUERY` (lời Hà: "báo lỗi như done=maybe").
- Không gửi `sort` thì giữ thứ tự như hiện nay (lời chị Linh).
- Việc chưa có hạn xếp cuối ở cả hai chiều; cùng hạn thì số việc nhỏ trước (chị Linh đã duyệt).
- Theo tên: thứ tự chữ cái tiếng Việt, không so mã ký tự (so mã ký tự đặt "Đặt phòng họp" sau "Viết hướng dẫn").

## Ràng buộc (từ AGENTS.md)
Tham số viết snake_case; lỗi trả bằng `sendError` với mã có sẵn `INVALID_QUERY`; dùng hàm có sẵn trong `src/utils/`; cập nhật dòng `GET /tasks` trong `docs/api.md`; không sửa `data/`, test có sẵn; không cài gói npm.

## Các cách đã cân nhắc
- Chọn: thêm tham số `sort` vào `GET /tasks`. App đang gọi đúng đường này.
- Bỏ: app tự xếp sau khi tải danh sách. Mỗi màn hình phải tự viết lại cách xếp.
