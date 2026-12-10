# Yêu cầu cho lệnh `undone`

Họ tên: Đặng Văn Luyện
Lớp: ...

## Việc cần làm (đề bài)

Thêm lệnh `undone <số>`: mở lại một việc đã đánh dấu xong, để nó trở lại chưa xong.

- Làm được: in `Đã mở lại #<số>: <tên việc>`, việc đó trở lại `[ ]` khi `list`.
- Chỉ đổi đúng việc được chỉ định, các việc khác giữ nguyên.
- Không làm được thì in **một dòng** nêu lý do, thoát với mã 1 và giữ nguyên dữ liệu. Có bốn trường hợp: thiếu số, số không hợp lệ (ví dụ `abc`), số không có trong danh sách, việc đó chưa xong.
- Ba lệnh cũ `add`, `list`, `done` phải chạy y như trước.
- Chỉ sửa `todo.js`. Không cài gói npm, không đổi tên hay đổi cách lưu của `todos.json`.

## Khung của bạn

```text
Mục tiêu: Thêm lệnh `undone <số>` vào app Todo, mở lại một việc đã đánh dấu xong để trở về trạng thái chưa xong.

Bối cảnh: App Todo chạy bằng Node 22 trong terminal. Tệp chính là `todo.js` ở thư mục gốc, đang có ba lệnh `add`, `list`, `done`. Dữ liệu lưu trong `todos.json` cùng thư mục. Mỗi việc khi `list` in dạng `#<số> [ ] <tên>` hoặc `#<số> [x] <tên>`.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Không đổi tên hay cách lưu của `todos.json`. Chỉ đổi trạng thái đúng việc được chỉ định, không đụng tới các việc khác. Khi không làm được thì in đúng một dòng nêu lý do ra stderr, thoát với mã 1 và giữ nguyên dữ liệu. Ba lệnh cũ `add`, `list`, `done` giữ nguyên hành vi.

Tiêu chí hoàn thành:
- Có việc #1 đã xong (`#1 [x] Đặt phòng họp`): `node todo.js undone 1` in `Đã mở lại #1: Đặt phòng họp` (mã thoát 0), sau đó `node todo.js list` in `#1 [ ] Đặt phòng họp`.
- Có việc #1 ("A") và #2 ("B") đều đã xong: `node todo.js undone 2` chỉ mở lại việc #2, sau đó `node todo.js list` in `#1 [x] A` và `#2 [ ] B`.
- Thiếu số hoặc số không hợp lệ: `node todo.js undone` và `node todo.js undone abc` đều in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.
- Số không có trong danh sách: `node todo.js undone 99` in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.
- Việc chưa xong (#2 đang là `[ ]`): `node todo.js undone 2` in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.
- Ba lệnh cũ giữ nguyên: `node todo.js add "Đặt phòng họp"`, `node todo.js done 1`, `node todo.js list` lần lượt in `Đã thêm #1: Đặt phòng họp`, `Đã xong #1: Đặt phòng họp`, và `#1 [x] Đặt phòng họp`.
```

## Tự kiểm

- [x] Chạy `node kiem_khung.js YEU_CAU.md 4 6`: mọi dòng phải là `ĐẠT` (công cụ chỉ kiểm hình thức).
- [x] Mục tiêu chỉ một việc.
- [x] Bối cảnh cho agent biết tệp nào, lệnh nào đang có, dữ liệu lưu ở đâu.
- [x] Ràng buộc nêu rõ cái gì không được đụng tới.
- [x] Mỗi tiêu chí là một lệnh gõ được cộng với kết quả mong đợi, không có chữ "chạy được", "không lỗi" trống trơn.
- [x] Đủ bốn trường hợp lỗi và cả lệnh cũ.
