# Yêu cầu cho lệnh `rename`

Họ tên: Đặng Văn Luyện
Lớp: CNTT4

Nhiệm vụ: viết khung bốn phần cho lệnh mới `rename`, dựa trên `HOP_DONG.md` (hợp đồng app hiện tại) và đề bài bên dưới. Việc giao cho agent làm ở Chặng 5 của `../CAC_BUOC.md`.

## Việc cần làm (đề bài)

Thêm lệnh `rename <số> <tên mới>`: đổi tên một việc đã có.

- Làm được: in `Đã đổi tên #<số>: <tên cũ> -> <tên mới>`. Khi `list`, việc đó hiện tên mới.
- Số của việc và trạng thái xong / chưa xong giữ nguyên. Việc khác không bị đụng tới.
- Tên mới có thể gồm nhiều từ, kể cả khi gõ không có dấu nháy (ví dụ `node todo.js rename 1 Gửi lịch demo` thì tên mới là `Gửi lịch demo`).
- Không làm được thì in **một dòng** nêu lý do, thoát với mã 1 và giữ nguyên dữ liệu. Có bốn trường hợp: số không hợp lệ (ví dụ `abc`), số không có trong danh sách, thiếu tên mới, tên mới rỗng.
- Ba lệnh cũ `add`, `list`, `done` phải chạy y như trước.
- Chỉ sửa `todo.js`. Không cài gói npm, không đổi cách lưu của `todos.json`.

## Khung của bạn

Giữ đúng bốn nhãn đầu dòng. Tiêu chí hoàn thành 5 đến 7 gạch; mỗi gạch là một lệnh cụ thể cộng kết quả mong đợi.

```text
Mục tiêu: Thêm lệnh `rename <số> <tên mới>` vào app Todo, đổi tên một việc đã có.

Bối cảnh: App Todo chạy bằng Node 22 trong terminal. Tệp chính là `todo.js` ở thư mục gốc, đang có ba lệnh `add`, `list`, `done`. Dữ liệu lưu trong `todos.json` cùng thư mục. Mỗi việc khi in bằng `list` có dạng `#<số> [ ] <tên>` hoặc `#<số> [x] <tên>`.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Không đổi cách lưu của `todos.json`. Số của việc và trạng thái xong / chưa xong phải giữ nguyên, không đụng tới các việc khác. Tên mới có thể gồm nhiều từ kể cả khi gõ không có dấu nháy. Khi không làm được thì in đúng một dòng nêu lý do ra stderr, thoát với mã 1 và giữ nguyên dữ liệu. Ba lệnh cũ `add`, `list`, `done` giữ nguyên.

Tiêu chí hoàn thành:
- Có việc #1 "Đặt phòng họp" và #2 "Gửi lịch demo": `node todo.js rename 1 "Đặt phòng họp lớn"` in `Đã đổi tên #1: Đặt phòng họp -> Đặt phòng họp lớn` (mã thoát 0), sau đó `node todo.js list` in `#1 [ ] Đặt phòng họp lớn` và `#2 [ ] Gửi lịch demo`.
- Có việc #1 đã xong (`#1 [x] A`): `node todo.js rename 1 Gửi lịch demo` nhận đủ tên nhiều từ không cần dấu nháy, in `Đã đổi tên #1: A -> Gửi lịch demo`, sau đó `node todo.js list` in `#1 [x] Gửi lịch demo`.
- Số không có trong danh sách: `node todo.js rename 99 X` in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên nội dung `todos.json`.
- Số không hợp lệ: `node todo.js rename abc X` in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên nội dung `todos.json`.
- Thiếu tên mới: `node todo.js rename 1` in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên nội dung `todos.json`.
- Tên mới rỗng: `node todo.js rename 1 "   "` in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên nội dung `todos.json`.
- Ba lệnh cũ giữ nguyên: `node todo.js add "Đặt phòng họp"`, `node todo.js done 1`, `node todo.js list` lần lượt in `Đã thêm #1: Đặt phòng họp`, `Đã xong #1: Đặt phòng họp`, và `#1 [x] Đặt phòng họp`.
```

## Tự kiểm

- [x] Chạy `node kiem_khung.js YEU_CAU.md 5 7`: mọi dòng phải là `ĐẠT` (công cụ chỉ kiểm hình thức).
- [x] Mục tiêu chỉ một việc.
- [x] Bối cảnh cho agent biết tệp nào, lệnh nào đang có, dữ liệu lưu ở đâu.
- [x] Ràng buộc nêu rõ cái gì không được đụng tới.
- [x] Mỗi tiêu chí là một lệnh gõ được cộng kết quả mong đợi, không có chữ "chạy được", "không lỗi" trống trơn.
- [x] Có trường hợp thành công, bốn trường hợp lỗi và lệnh cũ.
