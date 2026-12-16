# Plan sắp xếp danh sách việc

Spec: `docs/specs/sort-tasks.md`.

Dùng Node 22 và CommonJS. Giữ dữ liệu và test cũ, không cài gói. Dùng sendError và INVALID_QUERY hiện có. Dừng sau mỗi task để Nam đọc diff.

### Task 1: So sánh hạn

**Files:**
- Create: `src/utils/sort.js`

**Interfaces:**
- Produces: `compareByDue(a, b, descending)`

So sánh ngày ISO. Xử lý null trước khi đổi chiều so sánh ngày. Trả 0 khi hai hạn bằng nhau để giữ thứ tự gốc.

Run: `node -e "const {compareByDue}=require('./src/utils/sort'); const t=require('./data/tasks.json'); console.log(t.slice().sort((a,b)=>compareByDue(a,b,false)).map(x=>x.id).join(',')); console.log(t.slice().sort((a,b)=>compareByDue(a,b,true)).map(x=>x.id).join(','))"`
Expected: `1,2,5,3,6,4` rồi `6,3,5,2,1,4`.

### Task 2: Nối sắp xếp theo hạn vào route

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `compareByDue` (Task 1), `sendError` hiện có

Giữ kiểm tra và lọc done. Đọc sort, xử lý hai chiều hạn và trả lỗi cho giá trị chưa hỗ trợ, rỗng hoặc lặp.

Run: `node scripts/try-request.js GET "/tasks?sort=due_date"`
Expected: HTTP 200, #1, #2, #5, #3, #6, #4.

Run: `node scripts/try-request.js GET "/tasks?sort=-due_date"`
Expected: HTTP 200, #6, #3, #5, #2, #1, #4.

Run: `node scripts/try-request.js GET "/tasks"`
Expected: HTTP 200, #1, #2, #3, #4, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?done=false&sort=due_date"`
Expected: HTTP 200, #2, #5, #3, #6, #4.

Run: `node scripts/try-request.js GET "/tasks?sort=unknown"`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?sort="`
Expected: HTTP 400, `INVALID_QUERY`.

Run: `node scripts/try-request.js GET "/tasks?sort=due_date&sort=title"`
Expected: HTTP 400, `INVALID_QUERY`.

### Task 3: Bổ sung sắp xếp theo tên

**Files:**
- Modify: `src/routes/tasks.js`
- Modify: `src/utils/sort.js`

**Interfaces:**
- Consumes: điều phối sort (Task 2)

Bổ sung bộ so sánh tên theo locale vi, trả 0 khi tương đương, và nối giá trị title vào route.

Run: `node scripts/try-request.js GET "/tasks?sort=title"`
Expected: HTTP 200, #2, #1, #4, #3, #5, #6.

Run: `node scripts/try-request.js GET "/tasks?done=maybe&sort=title"`
Expected: HTTP 400, `INVALID_QUERY`.

### Task 4: Cập nhật hợp đồng API và test

**Files:**
- Modify: `docs/api.md`
- Create: `test/task-sort.test.js`

**Interfaces:**
- Consumes: các kiểu sắp xếp (Task 3), helper `startApp`

Ghi các giá trị và lỗi trong bảng API. Dùng dữ liệu riêng trong test cho trường hợp hai hạn trùng và hai tên trùng. Kiểm cả hai chiều ngày, có và không có lọc done.

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.` và toàn bộ test qua.

Run: `git diff --exit-code HEAD -- data/`
Expected: không có diff, mã thoát 0.
