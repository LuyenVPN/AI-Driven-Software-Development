# Phương án lập plan ngắn

Đặng Văn Luyện. Phương án thứ hai được soạn với Codex cho phần so sánh mô phỏng.

Spec: `docs/specs/task-search-filter.md`.

Dùng Node 22 và CommonJS. Giữ dữ liệu và test cũ, không cài gói. Sau mỗi task dừng để đọc diff.

### Task 1: Kiểm hợp đồng đầu vào

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Produces: đọc và kiểm tra query dùng chung cho route.

Dùng các helper của repo để kiểm done, assignee_id và ngày. Từ chối khóa lặp, khóa lạ và khoảng ngày ngược. Giữ hành vi hiện có khi không gửi query.

Run: `node scripts/try-request.js GET "/tasks"`
Expected: HTTP 200, #1, #2, #3, #4, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?assignee_id=0"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-02-30"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-15&due_to=2026-12-10"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?due_to="`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?search=demo"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?done=maybe"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?done=true&done=false"`
Expected: HTTP 400, `INVALID_QUERY`.

### Task 2: Áp dụng các điều kiện lọc

**Files:**
- Modify: `src/routes/tasks.js`
- Create: `src/utils/task-search.js`

**Interfaces:**
- Consumes: query đã kiểm (Task 1).

Chuẩn hóa tiêu đề và q. Áp dụng điều kiện tìm kiếm, người, trạng thái và khoảng ngày trong cùng một phép lọc để giữ thứ tự đầu vào.

Run: `node scripts/try-request.js GET "/tasks?q=ĐĂNG%20NHẬP"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?q=dang%20nhap"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?q=%20dang%20%20nhap%20"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?q="`
Expected: HTTP 200, #1, #2, #3, #4, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?q=zzzz"`
Expected: HTTP 200, [].

Run: `node scripts/try-request.js GET "/tasks?assignee_id=3"`
Expected: HTTP 200, #1, #5.

Run: `node scripts/try-request.js GET "/tasks?done=false"`
Expected: HTTP 200, #2, #3, #4, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?q=dang%20nhap&assignee_id=3&done=false&due_from=2026-12-08&due_to=2026-12-13"`
Expected: HTTP 200, #5.

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-10&due_to=2026-12-14"`
Expected: HTTP 200, #2, #3, #5.

### Task 3: Cập nhật tài liệu và hồi quy

**Files:**
- Modify: `docs/api.md`
- Create: `test/task-search-filter.test.js`

**Interfaces:**
- Consumes: bộ lọc đã nối vào route (Task 2).

Ghi hợp đồng tham số và thêm test hồi quy bằng startApp. Giữ nguyên các tệp test cũ.

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.` và tất cả test cũ và mới qua.
