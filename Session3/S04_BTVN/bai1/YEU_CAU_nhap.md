# Yêu cầu nháp: thêm lệnh `count` cho app Todo

(Bản này do một bạn viết vội. Nhiệm vụ của bạn là tìm chỗ thiếu, xem file `bai1.md`.)

```text
Mục tiêu: Thêm lệnh count.

Bối cảnh: App Todo chạy bằng Node trong terminal.

Ràng buộc: Làm cho nhanh, code cho gọn.

Tiêu chí hoàn thành:
- Chạy được.
- Không lỗi.
```

## Thông tin thêm (bạn dùng để viết lại ở `bai1.md`)

- App chạy bằng `node todo.js <lệnh>`, các lệnh có sẵn: `add`, `list`, `done`. Tệp chính là `todo.js`, dữ liệu nằm trong `todos.json`.
- Lệnh `count` cần in ra số việc chưa xong, theo mẫu: `Còn <số> việc chưa xong.` Ví dụ có 3 việc chưa xong thì in `Còn 3 việc chưa xong.`
- Chưa có việc nào, hoặc mọi việc đã xong, thì in `Còn 0 việc chưa xong.`
- `count` chỉ đọc dữ liệu, không được ghi đè `todos.json`.
- Ba lệnh cũ phải chạy y như trước.
- Chỉ dùng mô-đun có sẵn của Node, không cài gói npm.
