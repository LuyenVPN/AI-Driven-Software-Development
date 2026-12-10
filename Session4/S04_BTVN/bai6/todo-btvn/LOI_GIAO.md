# Lời giao cho từng bước

Họ tên: Đặng Văn Luyện
Lớp: ...

Mỗi bước một khung bốn phần, nhỏ hơn khung tổng ở `THIET_KE.md`. Khung bước sau phải nói rõ bước trước đã xong những gì (đó là phần Bối cảnh của nó). Tiêu chí mỗi bước 3 đến 6 gạch. Commit khung của bước **trước khi giao** (`Yêu cầu bước K`); đã commit thì không sửa khối `text` đó nữa, câu sửa gửi thêm cho agent thì ghi vào nhật ký.

## Bước 1

```text
Mục tiêu: Mở rộng lệnh `add` trong `todo.js` để hỗ trợ tham số tùy chọn `--han <YYYY-MM-DD>` ở cuối lệnh, kiểm tra ngày hợp lệ trên lịch và lưu trường `due` vào `todos.json`.

Bối cảnh: App Todo chạy bằng Node 22 trong terminal. Tệp chính là `todo.js` ở thư mục gốc, đang có ba lệnh `add`, `list`, `done`. Dữ liệu lưu trong `todos.json` cùng thư mục (`{ nextId, tasks: [{ id, title, done }] }`). Chưa có trường `due` hay tính năng hạn.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Chưa sửa `list`, chưa thêm lệnh `due`, giữ nguyên `done` và hành vi `add` khi không có `--han`. Việc không có `--han` không được có trường `due` trong `todos.json`. Tham số `--han <YYYY-MM-DD>` luôn nằm ở cuối lệnh; ngày phải đúng định dạng `YYYY-MM-DD` và có thật trên lịch. Khi có lỗi (ngày sai định dạng, ngày không có thật, thiếu giá trị sau `--han`, tên việc rỗng) thì in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.

Tiêu chí hoàn thành:
- Thêm việc có hạn (kể cả tên nhiều từ không cần nháy): `node todo.js add Gửi lịch demo --han 2026-12-21` in `Đã thêm #1: Gửi lịch demo (hạn 2026-12-21)` và lưu `due: "2026-12-21"` trong `todos.json`.
- Thêm việc không hạn giữ nguyên bản cũ: `node todo.js add "Đặt phòng họp"` in `Đã thêm #2: Đặt phòng họp` và đối tượng trong `todos.json` không có trường `due`.
- Ngày sai định dạng hoặc không có thật: `node todo.js add A --han 20-12-2026` và `node todo.js add A --han 2026-02-30` đều in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.
- Thiếu giá trị sau `--han` hoặc tên việc rỗng: `node todo.js add A --han` và `node todo.js add --han 2026-12-20` đều in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.
- Ba lệnh cũ giữ nguyên: `node todo.js add "A"`, `node todo.js done 1`, `node todo.js list` chạy đúng như trước và `node kiem_tra.js 1` đạt 10/10.
```

## Bước 2

```text
Mục tiêu: ...
Bối cảnh: ...
Ràng buộc: ...
Tiêu chí hoàn thành:
- ...
```

## Bước 3

```text
Mục tiêu: ...
Bối cảnh: ...
Ràng buộc: ...
Tiêu chí hoàn thành:
- ...
```
