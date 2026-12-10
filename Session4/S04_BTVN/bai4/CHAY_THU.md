# Chạy thử bản agent giao (không bắt buộc, giúp bạn tìm bằng chứng)

Trong `ban_giao/` có hai thư mục, mỗi thư mục là một app Todo chạy được:

- `truoc/`: `todo.js` trước khi giao (chưa có lệnh `next`).
- `sau/`: `todo.js` agent giao (có lệnh `next`).

Mở terminal trong `ban_giao/sau` và chạy:

```
node todo.js add "Đặt phòng họp"
node todo.js add "Gửi lịch demo"
node todo.js next
node todo.js done 1
node todo.js done 2
node todo.js next
```

Bạn sẽ thấy: lần `next` đầu có thêm một dòng `DEBUG`, lần `next` cuối (khi không còn việc chưa xong) bị sập. Chép đúng dòng bạn thấy vào cột "Bằng chứng" ở `bai4.md`.

Xóa dữ liệu thử để chạy lại từ đầu: xóa tệp `todos.json` trong thư mục `sau/`.

Xem phần agent đã đổi: `git diff --no-index truoc/todo.js sau/todo.js` (hoặc đọc `diff.txt`).
