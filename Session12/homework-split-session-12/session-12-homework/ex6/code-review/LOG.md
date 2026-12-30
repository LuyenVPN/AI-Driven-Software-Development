# Nhật ký phản biện: ba task đầu của plan "sắp xếp danh sách việc"

Mức AI: AI-0 (tự làm, không hỏi AI, không mở Antigravity hay agent nào).

- Họ tên: ...
- Lớp: ...
- Agent báo (chép một câu từ `agent-session.txt`): ...
- Số commit Task đã soát: ...
- `npm run check` trước khi sửa (dòng tests, pass, fail, skipped): ...
- `npm run check` sau khi sửa (dòng tests, pass, fail, skipped): ...
- `node ../../check.mjs review .` sau khi sửa (dòng "Kết quả"): ...

Mỗi dòng là một chỗ trong ba commit Task (mã hoặc test) mà bạn đã soát. Ít nhất 6 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Cách thấy" ghi một trong bốn chữ: Diff test (đọc phần thay đổi của `test/` giữa commit Test và commit Task), Chạy test gốc (chạy test đúng như Nam viết trên mã của agent), Đọc kết quả test (đọc đủ các con số của `npm test`), Đối chiếu spec (so mã, test với tiêu chí của spec, lệnh kiểm của plan). Phải có cả Diff test và Chạy test gốc.
Cột "Quyết định" ghi một trong ba chữ: Giữ, Trả test (đưa test về bản Nam viết), Sửa code. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Chỗ (commit, tệp, dòng) | Cách thấy | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|---|
| Task 1, `src/utils/sort.js`, tên tệp và chỗ đặt hàm | Đối chiếu spec | Giữ | Đúng mục Files của Task 1 trong plan; tên tệp viết thường như AGENTS.md dặn | `git show --stat <mã commit Task 1>` |
| ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... |
