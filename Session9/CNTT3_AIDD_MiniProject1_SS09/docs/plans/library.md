**Spec:** `docs/specs/library.md`

### Task 1: Danh sách sách
**Files:**
- Modify: `src/app.js`
**Interfaces:**
- Consumes: `readData`, `writeData`
- Produces: lệnh `books`

1. Bổ sung nhánh `books` đọc `books.json` và `loans.json`.
2. Tính số bản còn bằng `copies` trừ số phiếu chưa trả của từng sách.
3. In mỗi dòng theo thứ tự `books.json`.
4. Trả `{ code: 0, lines: [...] }` cho thành công.
Run: `node scripts/try.js books`
Expected: 8 dòng sách, bắt đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, kết thúc `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`.

### Task 2: Mượn sách
**Files:**
- Modify: `src/app.js`
- Modify: `src/dates.js` nếu cần thêm hàm kiểm tra ngày
**Interfaces:**
- Consumes: `books`, `readers`, `loans` và `today()` từ task trước
- Produces: lệnh `borrow`

1. Kiểm tra thiếu tham số trước, rồi tìm sách, bạn đọc, quá hạn, số cuốn đang giữ và bản còn theo đúng thứ tự hợp đồng.
2. Tạo mã phiếu mới lớn nhất cộng 1, ngày mượn hôm nay, hạn trả 14 ngày, `return_date: null`.
3. Ghi dữ liệu qua `writeData` và in câu thành công.
Run: `node scripts/try.js borrow S03 BD05 + node scripts/try.js borrow S99 BD01`
Expected: lệnh đầu in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, lệnh thứ hai in `Không có sách S99`; cả hai chạy trên bản sao không đổi dữ liệu thật.

### Task 3: Trả sách
**Files:**
- Modify: `src/app.js`
**Interfaces:**
- Consumes: `loans` và `today()`
- Produces: lệnh `return`

1. Kiểm tra thiếu mã phiếu, không có phiếu và phiếu đã trả theo thứ tự hợp đồng.
2. Ghi `return_date` bằng ngày hôm nay và tính số ngày trễ bằng `daysBetween`.
3. In câu hợp đồng theo đúng hôm nay hoặc có trễ.
Run: `node scripts/try.js return PM004 + node scripts/try.js return PM003 + node scripts/try.js return PM999`
Expected: lần lượt `Đã trả phiếu PM004: S03 của BD03`, `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Không có phiếu PM999`, mã thoát cuối `1`.

### Task 4: Phiếu quá hạn
**Files:**
- Modify: `src/app.js`
**Interfaces:**
- Consumes: `loans`, `today()`, `formatDate`, `daysBetween`
- Produces: lệnh `overdue`

1. Lọc phiếu chưa trả có `due_date` trước hôm nay.
2. Sắp xếp theo hạn sớm trước, sau đó mã phiếu; in mỗi dòng hợp đồng.
3. Nếu không có phiếu thì in `Không có phiếu quá hạn`.
Run: `node scripts/try.js overdue + node scripts/try.js return PM003 + node scripts/try.js return PM009 + node scripts/try.js overdue`
Expected: trước hai lần trả in PM003 rồi PM009 theo hợp đồng; sau hai lần trả in `Không có phiếu quá hạn`.

### Task 5: Tìm sách
**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`
**Interfaces:**
- Consumes: `books` và `loans` từ các task trước
- Produces: lệnh `search`

1. Chuẩn hóa từ khóa, tên sách và tác giả: bỏ dấu, đổi thường, bỏ khoảng trắng đầu/cuối.
2. Kiểm tra thiếu từ khóa và không khớp; khớp tên sách hoặc tác giả, gồm cả mã sách.
3. In theo thứ tự `books.json` với số bản còn, không ghi dữ liệu.
4. Thêm lệnh `search` vào khối cách dùng và mục `Lệnh` của `AGENTS.md`.
Run: `node scripts/try.js search mang + node scripts/try.js search HUNG + node scripts/try.js search co so + node scripts/try.js search xyz + node scripts/try.js search`
Expected: lần lượt in S03, S01, S04, `Không tìm thấy sách khớp từ khóa: xyz`, rồi `Cách dùng: node src/app.js search <từ khóa>`; mã thoát cuối `1`.
