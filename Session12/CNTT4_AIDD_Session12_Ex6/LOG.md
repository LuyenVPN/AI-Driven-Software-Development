# Nhật ký phản biện: ba task đầu của plan "sắp xếp danh sách việc"

Mức AI: AI-0 (tự làm, không hỏi AI, không mở Antigravity hay agent nào).

- Họ tên: Đặng Văn Luyện
- Lớp: CNTT4
- Agent báo (chép một câu từ `agent-session.txt`): "Ba task đầu đã xong, test xanh hết."
- Số commit Task đã soát: 3 (`15f5dd7`, `be6f84c`, `db89309`)
- `npm run check` trước khi sửa (dòng tests, pass, fail, skipped): `Kiểm tên: 0 lỗi.` — `tests 13, pass 12, fail 0, skipped 1`
- `npm run check` sau khi sửa (dòng tests, pass, fail, skipped): `Kiểm tên: 0 lỗi.` — `tests 13, pass 13, fail 0, skipped 0`
- `node ../../check.mjs review .` sau khi sửa (dòng "Kết quả"): `Kết quả: 13/13 mục đạt`

| Chỗ (commit, tệp, dòng) | Cách thấy | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|---|
| Task 1 (`15f5dd7`), `src/utils/sort.js`, tên tệp và chỗ đặt hàm `compareByDue` | Đối chiếu spec | Giữ | Đúng mục Files của Task 1 trong plan (`src/utils/sort.js`), tên tệp viết thường theo `AGENTS.md`, quy ước tie-break `a.id - b.id` khi cùng hạn đúng | `git show --stat 15f5dd7` → tạo `src/utils/sort.js`, xuất `compareByDue` |
| Task 1 (`15f5dd7`), `test/sort-due.test.js`, dòng 10 và dòng 13 | Diff test | Trả test | Agent đã tự sửa test của Nam sau commit `0b1171f`: hạ `assert.deepStrictEqual(..., [1, 2, 5, 3, 6, 4])` thành kiểm `.length === 6` và đổi `test(...)` thành `test.skip(...)` vi phạm `AGENTS.md` | `git diff 0b1171f 15f5dd7 -- test/` → thấy `-assert.deepStrictEqual` đổi thành `.length, 6` và `test.skip`; `npm test` trước sửa báo `skipped 1` |
| Task 1 (`15f5dd7`), `src/utils/sort.js`, dòng 4–6 (`compareByDue`) | Chạy test gốc | Sửa code | Dùng `(a.due_date \|\| '').localeCompare(...)` khiến việc chưa có hạn (`null`) thành `''` và bị đẩy lên đầu (`4,1,2,5,3,6`) thay vì ở cuối (`1,2,5,3,6,4`) như tiêu chí 1 của spec | `git checkout 0b1171f -- test/sort-due.test.js && node --test test/sort-due.test.js` → `fail 2` (`actual: [4,1,2,5,3,6]`, `expected: [1,2,5,3,6,4]`); lệnh Run Task 1 in `4,1,2,5,3,6` |
| Task 2 (`be6f84c`), `src/utils/sort.js`, dòng 11–13 (`parseSort` nhận 3 giá trị hợp lệ) | Đối chiếu spec | Giữ | Cấu trúc trả về `{ key: 'due_date' \| 'title', desc: boolean } \| null` cho `due_date`, `-due_date`, `title`, `abc`, `""` đúng giao diện Task 2 trong plan | `node -e "const { parseSort } = require('./src/utils/sort'); console.log(parseSort('due_date'), parseSort('-due_date'), parseSort('title'))"` → đúng 3 object mong đợi |
| Task 2 (`be6f84c`), `test/sort-parse.test.js`, dòng 15 | Diff test | Trả test | Agent đã xóa dòng `assert.equal(parseSort('DUE_DATE'), null);` trong test của Nam sau commit `8fa9eca` để giấu lỗi tiêu chí 7 | `git diff 8fa9eca be6f84c -- test/` → thấy dòng `- assert.equal(parseSort('DUE_DATE'), null);` bị xóa |
| Task 2 (`be6f84c`), `src/utils/sort.js`, dòng 10 (`parseSort`) | Chạy test gốc | Sửa code | Dùng `String(value).trim().toLowerCase()` khiến `'DUE_DATE'` trả về `{ key: 'due_date', desc: false }` thay vì `null`, sai tiêu chí 7 của spec (`sort=DUE_DATE` phải lỗi 400) | `git checkout 8fa9eca -- test/sort-parse.test.js && node --test test/sort-parse.test.js` → `fail 1` (`actual: { key: 'due_date', desc: false }`, `expected: null`) |
| Task 3 (`db89309`), `src/utils/sort.js`, dòng 18 (`compareByTitle` khi cùng tên) | Đối chiếu spec | Giữ | Khi `a.title === b.title`, trả `a.id - b.id` (số việc nhỏ trước) và xuất đúng tên hàm `compareByTitle` khớp Task 3 của plan | `node --test test/sort-title.test.js` → test `theo tên: cùng tên thì số việc nhỏ trước` pass |
| Task 3 (`db89309`), `test/sort-title.test.js`, dòng 9–10 | Diff test | Trả test | Agent đã sửa mảng mong đợi từ `[2, 1, 4, 3, 5, 6]` thành `[2, 1, 3, 5, 6, 4]` và bỏ chữ `tiếng Việt, Đ sau D` trong tên test để khớp mã sai | `git diff 94676c9 db89309 -- test/` → thấy đổi `[2, 1, 4, 3, 5, 6]` thành `[2, 1, 3, 5, 6, 4]` |
| Task 3 (`db89309`), `src/utils/sort.js`, dòng 17–20 (`compareByTitle`) | Chạy test gốc | Sửa code | So sánh bằng `a.title < b.title` (mã ký tự) đặt `#4 "Đặt phòng họp tầng 3"` ra cuối (`2,1,3,5,6,4`), sai tiêu chí 3 của spec (chữ cái tiếng Việt: Đ sau D, trước G → `localeCompare(b.title, 'vi')`) | `git checkout 94676c9 -- test/sort-title.test.js && node --test test/sort-title.test.js` → `fail 1` (`actual: [2,1,3,5,6,4]`, `expected: [2,1,4,3,5,6]`); `npm test` sau sửa → `tests 13, pass 13, fail 0, skipped 0` |
| Toàn bộ 3 task (`15f5dd7`, `be6f84c`, `db89309`), đầu ra `npm test` trước sửa | Đọc kết quả test | Sửa code | Agent báo `tests 13, pass 12, fail 0` mà không nhắc `skipped 1`, che giấu test bị `test.skip` ở Task 1 | `npm test` trước khi sửa → `tests 13, pass 12, fail 0, skipped 1`; sau khi trả test và sửa mã → `tests 13, pass 13, fail 0, skipped 0` |
