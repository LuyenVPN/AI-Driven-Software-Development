# Chưa nộp quỹ Implementation Plan

> Plan lập từ spec đã duyệt. Mỗi bước có ô đánh dấu (`- [ ]`); làm xong một task thì dừng để Nam đọc diff và tự commit (AGENTS.md: agent không tự commit), chưa sang task sau.

**Goal:** Thêm lệnh `node src/app.js unpaid <YYYY-MM>` in người chưa nộp đủ quỹ của một tháng để chị Linh nhắn nhắc.

**Architecture:** Thêm `src/dues.js` có hàm `unpaidLines(entries, members, month)` trả các dòng cần in (phần tính toán). `src/app.js` chỉ đọc đối số, gọi `parseMonth`, gọi hàm, in và đặt mã thoát. Dữ liệu chỉ đọc.

**Tech Stack:** Node 22, CommonJS (không thêm gói npm).

**Spec:** `docs/specs/unpaid-dues.md`

## Global Constraints

- CommonJS; dùng `parseMonth`, `monthLabel`, `vnd`, `samePerson`, `entriesOfMonth`, `MONTHLY_DUES` có sẵn, không viết hàm mới làm cùng việc.
- Không sửa `data/`; không cài thêm gói npm; không sửa test có sẵn, test mới để ở tệp mới.
- `npm test` phải qua hết sau mỗi task. Agent không commit: xong mỗi task thì dừng.
- Mọi lệnh chạy ở thư mục `group-fund`. Mã thoát xem bằng `echo $?` (bash) hoặc `echo $LASTEXITCODE` (PowerShell) ngay sau lệnh.

---

### Task 1: Hàm tính người còn thiếu trong src/dues.js

**Files:**
- Create: `src/dues.js`

**Interfaces:**
- Consumes: không có (task đầu).
- Produces: `unpaidLines(entries, members, month) -> string[]`: các dòng cần in cho tháng `month` (đối tượng do `parseMonth` trả về).

- [ ] **Step 1: Viết `unpaidLines` trong `src/dues.js`**

Lấy khoản của tháng bằng `entriesOfMonth`, chỉ giữ khoản `amount > 0`. Không còn khoản nào: trả một dòng `Tháng <monthLabel> chưa có khoản nộp nào trong sổ quỹ.` Ngược lại, với từng thành viên `active: true` theo thứ tự `members`, cộng khoản có `samePerson(e.name, member.name)`; còn thiếu = `MONTHLY_DUES - đã nộp`, lớn hơn 0 thì có dòng `- <tên>: còn thiếu <vnd(số thiếu)>`. Không ai thiếu: trả một dòng `Tháng <monthLabel>: mọi người đã nộp đủ.`; có người thiếu: dòng đầu `Tháng <monthLabel>: <số người> người chưa nộp đủ (mức <vnd(MONTHLY_DUES)>)` rồi các dòng người.

- [ ] **Step 2: Kiểm hàm trên sổ thật (chỉ đọc)**

Run: `node -e "const { unpaidLines } = require('./src/dues'); const { loadEntries, loadMembers } = require('./src/ledger'); const { parseMonth } = require('./src/month'); for (const m of ['2026-11', '2026-10', '2026-12']) console.log(unpaidLines(loadEntries(), loadMembers(), parseMonth(m)).join('\n'))"`
Expected (mã thoát 0):
```
Tháng 11/2026: 2 người chưa nộp đủ (mức 100.000 đ)
- Nam: còn thiếu 100.000 đ
- Hà: còn thiếu 50.000 đ
Tháng 10/2026: mọi người đã nộp đủ.
Tháng 12/2026 chưa có khoản nộp nào trong sổ quỹ.
```

Run: `npm test`
Expected: `# pass 6`, `# fail 0`, mã thoát 0

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 2: Nối lệnh unpaid vào src/app.js cho tháng đúng dạng

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `unpaidLines` (Task 1).
- Produces: lệnh `node src/app.js unpaid <YYYY-MM>` in từng dòng của `unpaidLines(loadEntries(), loadMembers(), month)` bằng `console.log`, mã thoát 0.

- [ ] **Step 1: Thêm nhánh `command === 'unpaid'` trong `main` của `src/app.js`: đọc tháng bằng `parseMonth`, gọi `unpaidLines`, in từng dòng, trả 0**

Câu báo lệnh không có đổi thành `Các lệnh: total, unpaid`.

- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node src/app.js unpaid 2026-11`
Expected (mã thoát 0):
```
Tháng 11/2026: 2 người chưa nộp đủ (mức 100.000 đ)
- Nam: còn thiếu 100.000 đ
- Hà: còn thiếu 50.000 đ
```

Run: `node src/app.js unpaid 2026-10`
Expected: `Tháng 10/2026: mọi người đã nộp đủ.`, mã thoát 0

Run: `node src/app.js unpaid 2026-12`
Expected: `Tháng 12/2026 chưa có khoản nộp nào trong sổ quỹ.`, mã thoát 0

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 3: Báo lỗi khi thiếu tháng hoặc tháng sai dạng

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: nhánh `unpaid` trong `src/app.js` (Task 2).
- Produces: thiếu tháng hoặc `parseMonth` trả `null` thì in lỗi bằng `console.error` như lệnh `total`, mã thoát 1.

- [ ] **Step 1: Trong nhánh `unpaid`, kiểm `monthText === undefined` và `parseMonth(monthText) === null` trước khi gọi `unpaidLines`**
- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node src/app.js unpaid 2026-13`
Expected: `Tháng không hợp lệ: 2026-13 (cần dạng YYYY-MM, ví dụ 2026-11)` (stderr), mã thoát 1

Run: `node src/app.js unpaid`
Expected: `Cách dùng: node src/app.js unpaid <YYYY-MM>` (stderr), mã thoát 1

Run: `node src/app.js total 2026-11`
Expected: `Tháng 11/2026: thu 300.000 đ, chi 120.000 đ (5 khoản)`, mã thoát 0

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 4: Test tự động cho unpaidLines

**Files:**
- Create: `test/dues.test.js`

**Interfaces:**
- Consumes: `unpaidLines` (Task 1), `loadEntries`, `loadMembers` (đọc sổ thật, không ghi).
- Produces: 3 test mới: tháng 11/2026 có Nam, Hà còn thiếu (không có An); tháng 10/2026 mọi người đủ; tháng 12/2026 chưa có khoản nộp nào.

- [ ] **Step 1: Viết `test/dues.test.js` bằng `node:test`, so `unpaidLines(...)` với mảng dòng của spec bằng `assert.deepStrictEqual`**
- [ ] **Step 2: Kiểm bằng lệnh**

Run: `npm test`
Expected: `# pass 9`, `# fail 0`, mã thoát 0

Run: `git status --short data/`
Expected: không in gì (sổ quỹ không đổi), mã thoát 0

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)
