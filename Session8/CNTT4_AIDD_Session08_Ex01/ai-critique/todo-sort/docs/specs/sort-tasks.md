# Sắp xếp danh sách việc (GET /tasks)

## User story

Là người dùng app di động của nhóm, mình muốn xếp danh sách việc theo hạn hoặc theo tên, để thấy việc gấp lên đầu và tìm việc theo tên cho nhanh.

## Tiêu chí chấp nhận

1. `node scripts/try-request.js GET "/tasks?sort=due_date"` → HTTP 200, #1, #2, #5, #3, #6, #4.
2. `node scripts/try-request.js GET "/tasks?sort=-due_date"` → HTTP 200, #6, #3, #5, #2, #1, #4.
3. `node scripts/try-request.js GET "/tasks?sort=title"` → HTTP 200, #2, #1, #4, #3, #5, #6.
4. `node scripts/try-request.js GET "/tasks"` → HTTP 200, #1, #2, #3, #4, #5, #6.
5. `node scripts/try-request.js GET "/tasks?done=false&sort=due_date"` → HTTP 200, #2, #5, #3, #6, #4.
6. `node scripts/try-request.js GET "/tasks?sort=unknown"` → HTTP 400, `INVALID_QUERY`.
7. `node scripts/try-request.js GET "/tasks?sort="` → HTTP 400, `INVALID_QUERY`.
8. `node scripts/try-request.js GET "/tasks?sort=due_date&sort=title"` → HTTP 400, `INVALID_QUERY`.
9. `node scripts/try-request.js GET "/tasks?done=maybe&sort=title"` → HTTP 400, `INVALID_QUERY`.
10. `npm run check` → `Kiểm tên: 0 lỗi.` và toàn bộ test qua.
Kiểm toàn vẹn dữ liệu — `git diff --exit-code HEAD -- data/` → không có diff, mã thoát 0.

Giữ dạng mảng và đầy đủ trường của từng việc. Lọc `done` trước khi sắp xếp. Hỗ trợ `due_date`, `-due_date` và `title`. Giữ thứ tự dữ liệu khi thiếu `sort`. Giá trị sai trả 400 `INVALID_QUERY`.

Đề xuất chờ chị Linh duyệt: việc không hạn luôn cuối danh sách ở cả hai chiều, giữ thứ tự gốc khi bằng nhau, xếp tên theo locale `vi`, tham số rỗng hoặc lặp trả 400 `INVALID_QUERY`. Bổ sung test dữ liệu riêng có hạn và tên trùng nhau để kiểm thứ tự ổn định.

## Ngoài phạm vi

- Phân trang.
- Sắp xếp theo nhiều trường hoặc theo người phụ trách.
- Lưu lựa chọn sắp xếp của người dùng.
- Thêm nút sắp xếp trên app.
