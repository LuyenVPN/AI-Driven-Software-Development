# Nhật ký Bài 3: giao yêu cầu `undone` cho agent

(Xem `../VI_DU_NHAT_KY.md` để biết mức chi tiết mong đợi.)

- Họ tên: ...
- Lớp: ...
- Chế độ đã dùng trong Antigravity (Fast hay Planning): ...
- Cài đặt hỏi trước đã bật: ...
- Ngày làm: ...

## 1. Các lệnh đã chạy, kết quả đọc được

Ghi theo thứ tự thực hiện. Cột "Lệnh" chép nguyên lệnh trong dấu backtick, cột "Kết quả" chép dòng quan trọng nhất.

| Bước | Lệnh | Kết quả |
|---|---|---|
| Trước khi giao: bản lưu | `node todo.js ...` > `../ban_luu.txt` | ... |
| Sau khi agent xong: bộ kiểm tra | `node kiem_tra.js` | ... |
| Sau khi agent xong: bản sau | `node todo.js ...` > `../ban_sau.txt` | ... |
| So sánh | `git diff --no-index ../ban_luu.txt ../ban_sau.txt` | ... |
| Xem agent đã sửa gì | `git diff --stat` | ... |

## 2. Ba nguồn bằng chứng

| Nguồn | Em đã làm gì | Em thấy gì |
|---|---|---|
| Bộ kiểm tra (`kiem_tra.js`) | ... | ... |
| Diff (tệp nào bị đổi) | ... | ... |
| Tự chạy app | ... | ... |

## 3. Quyết định

Mỗi chỗ đáng chú ý một dòng. Cột "Quyết định" chỉ ghi một trong ba chữ: Giữ, Sửa, Loại bỏ.

| Điều thấy | Quyết định | Vì sao |
|---|---|---|
| ... | ... | ... |

## 4. Số liệu

- Số lượt em gửi cho agent: ...
- Bộ kiểm tra ngay khi agent báo xong: .../8
- Bộ kiểm tra sau khi em xử lý: .../8
- Agent có sửa tệp nào ngoài `todo.js` không: ...
