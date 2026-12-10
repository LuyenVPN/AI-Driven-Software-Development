# Ví dụ một khung tốt (cho lệnh khác, để bạn tham khảo)

Đây là khung cho lệnh `find <từ khóa>` (in các việc có tên chứa từ khóa). Lệnh này **không** nằm trong bài nào của bạn, chỉ dùng để xem một khung đủ bốn phần trông như thế nào.

```text
Mục tiêu: Thêm lệnh `find <từ khóa>` vào app Todo, in ra các việc có tên chứa từ khóa.

Bối cảnh: App Todo chạy bằng Node 22 trong terminal. Tệp chính là `todo.js` ở thư mục gốc, đang có ba lệnh `add`, `list`, `done`. Dữ liệu lưu trong `todos.json` cùng thư mục. Mỗi việc khi in có dạng `#<số> [ ] <tên>` hoặc `#<số> [x] <tên>`.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Không đổi cách lưu của `todos.json`. Lệnh `find` chỉ đọc, không được ghi dữ liệu. Ba lệnh cũ giữ nguyên. Không phân biệt chữ hoa, chữ thường khi so khớp.

Tiêu chí hoàn thành:
- Có việc #1 "Đặt phòng họp" và #2 "Gửi lịch demo": `node todo.js find phòng` in đúng một dòng `#1 [ ] Đặt phòng họp`.
- Cùng dữ liệu đó, `node todo.js find PHÒNG` in kết quả giống hệt (không phân biệt hoa thường).
- Không việc nào khớp: `node todo.js find xyz` in `Không có việc nào khớp.` và thoát mã 0.
- Thiếu từ khóa: `node todo.js find` in một dòng nêu lý do và thoát mã 1.
- Sau khi chạy `node todo.js find phòng`, nội dung `todos.json` không đổi.
- Ba lệnh cũ: `node todo.js add "A"`, `node todo.js list`, `node todo.js done 1` in đúng như trước.
```

## Vì sao khung này tốt

| Phần | Điểm tốt |
|---|---|
| Mục tiêu | Chỉ một việc, nói rõ lệnh và kết quả |
| Bối cảnh | Cho agent biết tệp nào, lệnh nào đang có, dữ liệu ở đâu, định dạng dòng ra sao, nên agent không phải đoán |
| Ràng buộc | Nói rõ cái không được đụng (tệp khác, gói ngoài, cách lưu, lệnh cũ) và một quy tắc riêng (hoa thường) |
| Tiêu chí | Mỗi gạch là một lệnh gõ được kèm kết quả mong đợi; có thành công, không khớp, lỗi, không ghi dữ liệu, và lệnh cũ |

Bạn có thể kiểm hình thức của một khung bằng công cụ có sẵn: `node kiem_khung.js <tệp.md> <gạch tối thiểu> <gạch tối đa>`.
