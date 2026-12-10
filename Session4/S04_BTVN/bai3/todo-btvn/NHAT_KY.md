# Nhật ký Bài 3: giao yêu cầu `undone` cho agent

(Xem `../VI_DU_NHAT_KY.md` để biết mức chi tiết mong đợi.)

- Họ tên: Đặng Văn Luyện
- Lớp: ...
- Chế độ đã dùng trong Antigravity (Fast hay Planning): Fast
- Cài đặt hỏi trước đã bật: Có (hỏi trước khi chạy lệnh terminal và thay đổi tệp)
- Ngày làm: 10/12/2026

## 1. Các lệnh đã chạy, kết quả đọc được

Ghi theo thứ tự thực hiện. Cột "Lệnh" chép nguyên lệnh trong dấu backtick, cột "Kết quả" chép dòng quan trọng nhất.

| Bước | Lệnh | Kết quả |
|---|---|---|
| Trước khi giao: bản lưu | `node todo.js add "Đặt phòng họp"`, `node todo.js add "Gửi lịch demo"`, `node todo.js done 1`, `node todo.js list > ../ban_luu.txt` | `ban_luu.txt` gồm 2 dòng: `#1 [x] Đặt phòng họp` và `#2 [ ] Gửi lịch demo` |
| Sau khi agent xong: bộ kiểm tra | `node kiem_tra.js` | `8/8 tình huống đạt.` (ban đầu trước khi cài `undone` là `5/8`) |
| Sau khi agent xong: bản sau | `node todo.js done 1`, `node todo.js list > ../ban_sau.txt` | `ban_sau.txt` gồm 2 dòng: `#1 [x] Đặt phòng họp` và `#2 [ ] Gửi lịch demo` |
| So sánh | `git diff --no-index ../ban_luu.txt ../ban_sau.txt` | Không in gì (mã thoát 0): hai bản giống hệt nhau |
| Xem agent đã sửa gì | `git diff --stat` | `todo.js \| 19 ++++++++++++++++---` (`1 file changed, 16 insertions(+), 3 deletions(-)`) |

## 2. Ba nguồn bằng chứng

| Nguồn | Em đã làm gì | Em thấy gì |
|---|---|---|
| Bộ kiểm tra (`kiem_tra.js`) | Chạy `node kiem_tra.js` ngay sau khi agent hoàn thành | `8/8 tình huống đạt.` Cả 4 tình huống lệnh `undone`, 4 tình huống lỗi (`99`, `abc`, thiếu số, việc chưa xong `#2`) và 3 lệnh cũ đều `ĐẠT`. |
| Diff (tệp nào bị đổi) | Chạy `git status --short` và `git diff --stat` | Chỉ có duy nhất `M todo.js` (+16/-3 dòng). Không thêm tệp lạ, không sửa `HOP_DONG.md` hay `YEU_CAU.md`, không có dòng in debug hay hàm thừa. |
| Tự chạy app | Chạy `node todo.js undone 1`, `node todo.js list`, và trường hợp lỗi `node todo.js undone 2` | `undone 1` in `Đã mở lại #1: Đặt phòng họp`; `list` in `#1 [ ] Đặt phòng họp` và `#2 [ ] Gửi lịch demo`; `undone 2` in `Việc #2 chưa được đánh dấu xong.` ra stderr và thoát mã 1. Đưa `#1` về xong rồi so `ban_luu.txt` với `ban_sau.txt` khớp hoàn toàn. |

## 3. Quyết định

Mỗi chỗ đáng chú ý một dòng. Cột "Quyết định" chỉ ghi một trong ba chữ: Giữ, Sửa, Loại bỏ.

| Điều thấy | Quyết định | Vì sao |
|---|---|---|
| Không thấy chỗ hỏng | Giữ | `node kiem_tra.js` đạt 8/8 ngay lượt đầu; `git status --short` chỉ có `M todo.js`; `git diff` chỉ thêm hàm `undone`, đăng ký trong `commands` và cập nhật dòng hướng dẫn dùng, không có tệp thừa hay dòng debug. |
| Hàm `undone` mở lại đúng việc đã xong và giữ nguyên dữ liệu khi lỗi | Giữ | Đã kiểm chứng cả bằng bộ kiểm tra tự động (8/8), chạy thật (`undone 1`, `undone 2`), và `git diff --no-index ../ban_luu.txt ../ban_sau.txt` không khác biệt. |

## 4. Số liệu

- Số lượt em gửi cho agent: 1 (một lượt giao)
- Bộ kiểm tra ngay khi agent báo xong: 8/8
- Bộ kiểm tra sau khi em xử lý: 8/8
- Agent có sửa tệp nào ngoài `todo.js` không: Không (`git status --short` chỉ có `M todo.js`)


## 5. Kết quả `git log --oneline`

```text
6ac5100 Thêm lệnh undone
662f895 Yêu cầu: lệnh undone
dd7394b Điểm xuất phát
```
