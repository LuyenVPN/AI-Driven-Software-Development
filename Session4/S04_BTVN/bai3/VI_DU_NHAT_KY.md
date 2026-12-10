# Ví dụ một nhật ký đã điền (cho một lệnh khác: `find`)

Dùng để xem mức chi tiết mong đợi. Nội dung của bạn phải là điều bạn thấy thật khi làm bài.

## Ba nguồn bằng chứng

| Nguồn | Em đã làm gì | Em thấy gì |
|---|---|---|
| Bộ kiểm tra | Chạy `node kiem_tra.js` ngay khi agent báo xong | 7/8 đạt. Tình huống 4 hỏng: `find PHÒNG` không ra kết quả vì agent so khớp phân biệt hoa thường |
| Diff | Chạy `git status --short` và `git diff --stat` | Agent đụng 2 tệp: `todo.js` (đúng) và `README.md` (tệp mới, khung không yêu cầu) |
| Chạy thật | Chạy `node todo.js find phòng` rồi `node todo.js find xyz` | Lần đầu in `#1 [ ] Đặt phòng họp`; lần hai in `Không có việc nào khớp.` đúng như khung |

## Quyết định

| Điều thấy | Quyết định | Vì sao |
|---|---|---|
| `README.md` là tệp mới agent thêm | Loại bỏ | Khung ghi "chỉ sửa todo.js"; tệp này ngoài phạm vi. Đã chạy `git restore` và xóa tệp |
| `find PHÒNG` không khớp | Sửa | Khung yêu cầu không phân biệt hoa thường. Em gửi thêm một câu: "Lệnh find phải không phân biệt hoa thường; kiểm bằng `node todo.js find PHÒNG`, phải in giống `find phòng`" |
| Hàm `find` chỉ đọc, không ghi dữ liệu | Giữ | `todos.json` không đổi sau khi chạy (đã so bằng `git status`) |

## Số liệu

- Số lượt em gửi cho agent: 2 (một lượt giao, một lượt sửa)
- Bộ kiểm tra ngay khi agent báo xong: 7/8
- Bộ kiểm tra sau khi em xử lý: 8/8
- Agent có sửa tệp nào ngoài `todo.js` không: có, thêm `README.md`
