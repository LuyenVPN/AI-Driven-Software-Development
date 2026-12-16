# Plan tìm kiếm và lọc

Spec: `docs/specs/task-search-filter.md`.

Dùng Node 22 và CommonJS. Giữ test hiện có, không sửa dữ liệu và không cài gói. Kiểm từng task rồi dừng để Nam đọc diff.

### Task 1: Chuẩn hóa và tìm theo tiêu đề

**Files:**
- Create: `src/utils/task-search.js`
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Produces: hàm chuẩn hóa và lọc theo `q`.

Chuẩn hóa hai phía theo spec và nối tìm chuỗi con vào route. Tham số rỗng giữ thứ tự hiện tại.

Run: `node scripts/try-request.js GET "/tasks?q=ĐĂNG%20NHẬP"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?q=dang%20nhap"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?q=dat%20phong"`
Expected: HTTP 200, #4.

Run: `node scripts/try-request.js GET "/tasks?q=%20dang%20%20nhap%20"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?q="`
Expected: HTTP 200, #1, #2, #3, #4, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?q=zzzz"`
Expected: HTTP 200, [].

Run: `node scripts/try-request.js GET "/tasks?q=%20%20"`
Expected: HTTP 200, #1, #2, #3, #4, #5, #6.

### Task 2: Kiểm tham số và lọc người phụ trách

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: lọc `q` (Task 1), `parseId`, `parseFlag` và `sendError` hiện có.

Khai báo danh sách tham số hợp lệ, từ chối tên lạ và khóa lặp, thêm điều kiện assignee_id, giữ cách đọc done. Chấp nhận tên hai tham số ngày để nối xử lý ở Task 3.

Run: `node scripts/try-request.js GET "/tasks?assignee_id=3"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?done=false"`
Expected: HTTP 200, #2, #3, #4, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?assignee_id=999"`
Expected: HTTP 200, [].

Run: `node scripts/try-request.js GET "/tasks?assignee_id=0"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?search=demo"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?done=maybe"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?done=true&done=false"`
Expected: HTTP 400, `INVALID_QUERY`.

### Task 3: Lọc theo cận ngày

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: kiểm tham số và các điều kiện đã có (Task 2), `isValidDate` hiện có.

Kiểm từng ngày, đối chiếu thứ tự hai cận, bỏ việc không hạn khi áp dụng lọc ngày. Kết hợp mọi điều kiện bằng AND.

Run: `node scripts/try-request.js GET "/tasks?q=dang%20nhap&assignee_id=3&done=false&due_from=2026-12-08&due_to=2026-12-13"`
Expected: HTTP 200, #5.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-10&due_to=2026-12-14"`
Expected: HTTP 200, #2, #3, #5.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-14"`
Expected: HTTP 200, #3, #6.

Run: `node scripts/try-request.js GET "/tasks?due_to=2026-12-08"`
Expected: HTTP 200, #1.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-02-30"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-15&due_to=2026-12-10"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?due_to="`
Expected: HTTP 400, `INVALID_QUERY`.

### Task 4: Ghi hợp đồng API và kiểm hồi quy

**Files:**
- Modify: `docs/api.md`
- Create: `test/task-search-filter.test.js`

**Interfaces:**
- Consumes: hành vi route (Task 3) và helper `startApp` hiện có.

Cập nhật dòng GET /tasks và thêm test mới cho chuẩn hóa, khoảng ngày, lỗi và kết hợp lọc. Kiểm tra cấu trúc đầy đủ của từng việc và danh sách mặc định.

Run: `node scripts/try-request.js GET "/tasks"`
Expected: HTTP 200, #1, #2, #3, #4, #5, #6.

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.` và tất cả test cũ và mới qua.
