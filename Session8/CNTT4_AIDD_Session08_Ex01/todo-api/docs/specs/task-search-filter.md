# Tìm kiếm và lọc danh sách việc

## User story

Là người dùng màn hình Việc của nhóm, mình muốn tìm theo tên việc và kết hợp các bộ lọc, để nhanh chóng tìm được việc cần xem.

## Tiêu chí chấp nhận

Dùng dữ liệu gốc và giữ thứ tự trong sổ. Phản hồi 200 là mảng việc với đầy đủ trường hiện có.

1. `node scripts/try-request.js GET "/tasks"` → HTTP 200, #1, #2, #3, #4, #5, #6.
2. `node scripts/try-request.js GET "/tasks?q=ĐĂNG%20NHẬP"` → HTTP 200, #1, #5.
3. `node scripts/try-request.js GET "/tasks?q=dang%20nhap"` → HTTP 200, #1, #5.
4. `node scripts/try-request.js GET "/tasks?q=dat%20phong"` → HTTP 200, #4.
5. `node scripts/try-request.js GET "/tasks?q=%20dang%20%20nhap%20"` → HTTP 200, #1, #5.
6. `node scripts/try-request.js GET "/tasks?q="` → HTTP 200, #1, #2, #3, #4, #5, #6.
7. `node scripts/try-request.js GET "/tasks?q=zzzz"` → HTTP 200, [].
8. `node scripts/try-request.js GET "/tasks?assignee_id=3"` → HTTP 200, #1, #5.
9. `node scripts/try-request.js GET "/tasks?done=false"` → HTTP 200, #2, #3, #4, #5, #6.
10. `node scripts/try-request.js GET "/tasks?q=dang%20nhap&assignee_id=3&done=false&due_from=2026-12-08&due_to=2026-12-13"` → HTTP 200, #5.
11. `node scripts/try-request.js GET "/tasks?due_from=2026-12-10&due_to=2026-12-14"` → HTTP 200, #2, #3, #5.
12. `node scripts/try-request.js GET "/tasks?due_from=2026-12-14"` → HTTP 200, #3, #6.
13. `node scripts/try-request.js GET "/tasks?due_to=2026-12-08"` → HTTP 200, #1.
14. `node scripts/try-request.js GET "/tasks?assignee_id=999"` → HTTP 200, [].
15. `node scripts/try-request.js GET "/tasks?assignee_id=0"` → HTTP 400, `INVALID_QUERY`.
16. `node scripts/try-request.js GET "/tasks?due_from=2026-02-30"` → HTTP 400, `INVALID_QUERY`.
17. `node scripts/try-request.js GET "/tasks?due_from=2026-12-15&due_to=2026-12-10"` → HTTP 400, `INVALID_QUERY`.
18. `node scripts/try-request.js GET "/tasks?due_to="` → HTTP 400, `INVALID_QUERY`.
19. `node scripts/try-request.js GET "/tasks?search=demo"` → HTTP 400, `INVALID_QUERY`.
20. `node scripts/try-request.js GET "/tasks?done=maybe"` → HTTP 400, `INVALID_QUERY`.
21. `node scripts/try-request.js GET "/tasks?done=true&done=false"` → HTTP 400, `INVALID_QUERY`.
22. `node scripts/try-request.js GET "/tasks?q=%20%20"` → HTTP 200, #1, #2, #3, #4, #5, #6.
23. `npm run check` → `Kiểm tên: 0 lỗi.` và tất cả test cũ và mới qua.

## Quy tắc tham số

- `q` tìm chuỗi con trong tiêu đề. Chuẩn hóa hai phía bằng Unicode NFD, bỏ dấu kết hợp, đổi đ/Đ thành d, chuyển chữ thường và thu gọn khoảng trắng. Sau chuẩn hóa, chuỗi rỗng bỏ qua tìm kiếm.
- `assignee_id` là ID nguyên dương theo quy ước repo. ID hợp lệ không khớp việc nào trả mảng rỗng. `done` giữ quy tắc hiện hữu.
- `due_from` và `due_to` nhận ngày hợp lệ dạng YYYY-MM-DD, mỗi cận tùy chọn và bao gồm ngày tại cận. Việc không hạn bị loại khi dùng ít nhất một cận.
- Các điều kiện kết hợp bằng AND. Tham số lạ, lặp hoặc giá trị sai trả 400 `INVALID_QUERY`. Tham số bộ lọc có mặt nhưng rỗng là sai, riêng `q` rỗng được bỏ qua.
- Tên tham số, cận bao gồm, xử lý lặp và hành vi ID chưa khớp là các quyết định thiết kế đề xuất. Cập nhật bảng GET /tasks khi triển khai.

## Ngoài phạm vi

- Tìm theo tên người phụ trách hoặc thuộc tính khác.
- Sắp xếp và phân trang.
- Thay đổi cấu trúc phản hồi hoặc giao diện app.
