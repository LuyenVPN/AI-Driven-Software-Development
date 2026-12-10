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
Mục tiêu: Cập nhật lệnh `list` trong `todo.js` để hiển thị thêm `(hạn <YYYY-MM-DD>)` cho các việc có trường `due`, đồng thời giữ nguyên định dạng cho việc không có hạn và dữ liệu cũ.

Bối cảnh: App Todo chạy bằng Node 22 với tệp chính `todo.js` và dữ liệu lưu trong `todos.json`. Bước 1 đã hoàn thành: lệnh `add` đã hỗ trợ `--han <YYYY-MM-DD>` và lưu chuỗi `due` vào đối tượng việc trong `todos.json` (việc không hạn không có trường `due`). Dữ liệu cũ trong `mau_du_lieu/todos_cu.json` cũng không có trường `due`.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Chưa thêm lệnh `due`. Không sửa hành vi `add` (cả có và không có `--han`) và `done` (đánh dấu xong không được làm mất trường `due`). Việc không có trường `due` phải in y nguyên `#<số> [ ] <tên>` hoặc `#<số> [x] <tên>`, không được in `(hạn undefined)` hay sập trên dữ liệu cũ.

Tiêu chí hoàn thành:
- Danh sách hỗn hợp có hạn và không hạn: sau `node todo.js add A --han 2026-12-20` và `node todo.js add B`, chạy `node todo.js list` in `#1 [ ] A (hạn 2026-12-20)` và `#2 [ ] B`.
- Việc đã xong vẫn hiện hạn: sau `node todo.js add A --han 2026-12-20` và `node todo.js done 1`, chạy `node todo.js list` in `#1 [x] A (hạn 2026-12-20)` và `todos.json` vẫn giữ `due: "2026-12-20"`.
- Tương thích dữ liệu cũ: chép `mau_du_lieu/todos_cu.json` sang `todos.json` rồi chạy `node todo.js list` in đúng 3 dòng `#1 [ ] Đặt phòng họp`, `#2 [x] Gửi lịch demo`, `#3 [ ] Soát lại báo cáo tuần` (mã thoát 0).
- Danh sách rỗng giữ nguyên bản cũ: khi chưa có việc nào, chạy `node todo.js list` vẫn in `Chưa có việc nào.` và thoát mã 0.
```

## Bước 3

```text
Mục tiêu: Thêm lệnh `due [<YYYY-MM-DD>]` vào `todo.js` để liệt kê các việc chưa xong có hạn nhỏ hơn hoặc bằng ngày đích (mặc định là ngày hôm nay của máy), sắp xếp theo hạn tăng dần và đánh dấu quá hạn.

Bối cảnh: App Todo chạy bằng Node 22 với tệp chính `todo.js` và dữ liệu lưu trong `todos.json`. Bước 1 và Bước 2 đã hoàn thành: `add` đã hỗ trợ `--han <YYYY-MM-DD>`, đã có hàm kiểm tra ngày hợp lệ `isValidDate`, trường `due` được lưu dạng `YYYY-MM-DD` (việc không hạn không có trường `due`), và `list` đã in `(hạn <ngày>)` cho việc có hạn đồng thời giữ nguyên dữ liệu cũ.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Lệnh `due` chỉ đọc, tuyệt đối không ghi sửa `todos.json`. Giữ nguyên hoàn toàn hành vi `add`, `list`, `done` và khả năng đọc dữ liệu cũ. Khi không truyền `<ngày>` phải dùng ngày hôm nay theo giờ máy địa phương (không dùng UTC `toISOString()`). Xếp theo hạn tăng dần, cùng hạn thì số `id` nhỏ trước; chỉ gắn `, quá hạn` khi hạn nhỏ hơn hẳn `<ngày>`. Nếu `<ngày>` sai định dạng hoặc không có thật trên lịch thì in đúng một dòng lý do ra stderr và thoát mã 1.

Tiêu chí hoàn thành:
- Lọc, xếp và đánh dấu quá hạn: có việc chưa xong hạn `2026-12-18` (#1, #4), hạn `2026-12-20` (#2), việc không hạn (#3), hạn `2026-12-30` (#5) và việc đã xong hạn `2026-12-15` (#6), chạy `node todo.js due 2026-12-20` in đúng 3 dòng `#1 [ ] ... (hạn 2026-12-18, quá hạn)`, `#4 [ ] ... (hạn 2026-12-18, quá hạn)`, `#2 [ ] ... (hạn 2026-12-20)`.
- Không có việc đến hạn: có việc hạn `2026-12-30`, chạy `node todo.js due 2026-12-01` in `Không có việc đến hạn.` và thoát mã 0.
- Mặc định ngày hôm nay: có việc hạn bằng ngày hôm nay của máy và việc hạn `2999-01-01`, chạy `node todo.js due` chỉ in việc có hạn hôm nay mà không có chữ `, quá hạn`.
- Ngày không hợp lệ: `node todo.js due 2026-13-40` và `node todo.js due abc` đều in đúng một dòng lý do ra stderr và thoát mã 1.
- Chỉ đọc và không ảnh hưởng lệnh cũ: sau khi chạy `node todo.js due 2026-12-31`, nội dung `todos.json` không đổi và `node todo.js list` trên dữ liệu cũ vẫn in nguyên như trước.
```
