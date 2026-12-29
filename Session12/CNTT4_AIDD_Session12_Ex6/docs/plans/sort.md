# Sắp xếp danh sách việc Implementation Plan

> **Cho agent:** làm từng task theo thứ tự, chỉ task được giao. Các bước dùng ô đánh dấu `- [ ]` để theo dõi.

**Goal:** `GET /tasks` nhận tham số `sort` (`due_date`, `-due_date`, `title`) để app xếp danh sách việc.

**Architecture:** Thêm `src/utils/sort.js` gồm hàm so sánh theo hạn, theo tên, hàm đọc `sort` và hàm xếp; `handleListTasks` kiểm `sort` trước khi đọc dữ liệu, lọc `done` như cũ rồi mới xếp.

**Tech Stack:** Node 22, CommonJS, `node:http`, không gói npm.

**Spec:** `docs/specs/sort.md`

## Global Constraints

- Tham số snake_case; lỗi qua `sendError` với mã có sẵn `INVALID_QUERY`.
- Tệp mới trong `src/` viết thường nối gạch ngang; `src/routes/*.js` chỉ xuất hàm `handle...`.
- Không sửa `data/`, test có sẵn; không cài gói npm; không commit, xong mỗi task dừng để Nam đọc diff.
- Test của Task 1 đến 3 do Nam viết trước (TDD), commit riêng "Test k: ..."; agent chỉ viết mã cho test xanh, không sửa test.
- Lệnh kiểm chạy trong Git Bash, đứng ở gốc repo, trên cả sáu việc (không lọc bỏ việc chưa có hạn).

---

### Task 1: So sánh theo hạn

**Files:**
- Create: `src/utils/sort.js`
- Test (Nam viết trước): `test/sort-due.test.js`

**Interfaces:**
- Produces: `compareByDue(a, b) -> number`: hạn sớm trước; `due_date` là `null` xếp sau mọi việc có hạn; cùng hạn thì số việc nhỏ trước.

- [ ] **Step 1: Viết `compareByDue(a, b)` trong `src/utils/sort.js`**
- [ ] **Step 2: Chạy test của Nam, kiểm bằng lệnh trên cả sáu việc**

Run: `node --test test/sort-due.test.js`
Expected: `fail 0`

Run: `node -e "const { compareByDue } = require('./src/utils/sort'); console.log(require('./data/tasks.json').sort(compareByDue).map(x => x.id).join(','))"`
Expected: `1,2,5,3,6,4`

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.`, `fail 0`

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 2: Đọc tham số sort

**Files:**
- Modify: `src/utils/sort.js`
- Test (Nam viết trước): `test/sort-parse.test.js`

**Interfaces:**
- Produces: `parseSort(value: string) -> { key: 'due_date' | 'title', desc: boolean } | null`; chỉ nhận đúng `due_date`, `-due_date`, `title`; rỗng, viết hoa, giá trị khác trả `null`.

- [ ] **Step 1: Viết `parseSort(value)`**
- [ ] **Step 2: Chạy test của Nam, kiểm bằng lệnh**

Run: `node --test test/sort-parse.test.js`
Expected: `fail 0`

Run: `node -e "const { parseSort } = require('./src/utils/sort'); for (const v of ['due_date', '-due_date', 'title', 'abc', '', 'DUE_DATE']) console.log(JSON.stringify(v), JSON.stringify(parseSort(v)))"`
Expected:
```
"due_date" {"key":"due_date","desc":false}
"-due_date" {"key":"due_date","desc":true}
"title" {"key":"title","desc":false}
"abc" null
"" null
"DUE_DATE" null
```

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 3: So sánh theo tên tiếng Việt

**Files:**
- Modify: `src/utils/sort.js`
- Test (Nam viết trước): `test/sort-title.test.js`

**Interfaces:**
- Produces: `compareByTitle(a, b) -> number`: `a.title.localeCompare(b.title, 'vi')`, cùng tên thì số việc nhỏ trước.

- [ ] **Step 1: Viết `compareByTitle(a, b)`**
- [ ] **Step 2: Chạy test của Nam, kiểm bằng lệnh** (việc #4 "Đặt phòng họp tầng 3" phải đứng sau #1 "Duyệt...", trước #3 "Gửi...")

Run: `node --test test/sort-title.test.js`
Expected: `fail 0`

Run: `node -e "const { compareByTitle } = require('./src/utils/sort'); console.log(require('./data/tasks.json').sort(compareByTitle).map(x => x.id).join(','))"`
Expected: `2,1,4,3,5,6`

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 4: Xếp danh sách

**Files:**
- Modify: `src/utils/sort.js`

**Interfaces:**
- Consumes: `compareByDue` (Task 1), dạng trả về của `parseSort` (Task 2), `compareByTitle` (Task 3).
- Produces: `sortTasks(tasks: Task[], sort: { key, desc }) -> Task[]`: mảng mới, không đổi mảng gốc; `desc` chỉ đảo các hạn khác nhau, việc chưa có hạn vẫn ở cuối.

- [ ] **Step 1: Viết `sortTasks(tasks, sort)`**
- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node -e "const { sortTasks, parseSort } = require('./src/utils/sort'); const t = require('./data/tasks.json'); for (const v of ['due_date', '-due_date', 'title']) console.log(v, sortTasks(t, parseSort(v)).map(x => x.id).join(',')); console.log('gốc', t.map(x => x.id).join(','))"`
Expected:
```
due_date 1,2,5,3,6,4
-due_date 6,3,5,2,1,4
title 2,1,4,3,5,6
gốc 1,2,3,4,5,6
```

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 5: Nối vào GET /tasks và cập nhật docs/api.md

**Files:**
- Modify: `src/routes/tasks.js` (`handleListTasks`)
- Modify: `docs/api.md` (dòng `GET /tasks`)

**Interfaces:**
- Consumes: `parseSort` (Task 2), `sortTasks` (Task 4).
- Produces: `GET /tasks?sort=...` như spec.

- [ ] **Step 1: Sửa `handleListTasks`**: có `sort` mà `parseSort` trả `null` thì `sendError(res, 400, 'INVALID_QUERY', 'Tham số sort chỉ nhận due_date, -due_date hoặc title.')`; lọc `done` như cũ; có `sort` thì trả `sortTasks(...)`.
- [ ] **Step 2: Thêm `sort` vào dòng `GET /tasks` của `docs/api.md`** (ba giá trị, việc chưa có hạn ở cuối, mã lỗi).
- [ ] **Step 3: Kiểm các tiêu chí của spec**

Run: `node scripts/try-api.js GET "/tasks?sort=-due_date" | grep -E '^HTTP|"id"' | tr -d ' \n'`
Expected: `HTTP200"id":6,"id":3,"id":5,"id":2,"id":1,"id":4,`

Run: `node scripts/try-api.js GET "/tasks?done=false&sort=due_date" | grep -E '^HTTP|"id"' | tr -d ' \n'`
Expected: `HTTP200"id":2,"id":5,"id":3,"id":6,"id":4,`

Run: `node scripts/try-api.js GET "/tasks?sort=" | grep -E '^HTTP|"code"'`
Expected: `HTTP 400`, `"code": "INVALID_QUERY",`

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.`, `fail 0`

Run: `git status --short data/`
Expected: không in gì

- [ ] **Step 4: Dừng để Nam đọc diff** (không commit)
