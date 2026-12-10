# Nhật ký Bài tổng hợp: hạn của việc

- Họ tên: Đặng Văn Luyện
- Lớp: ...
- Ngày làm: 10/12/2026

Mỗi bước điền một khối. Cột "Quyết định" chỉ ghi Giữ, Sửa hoặc Loại bỏ. Nếu không thấy chỗ hỏng, ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.

## Bước 1: add có hạn

- Chế độ và mức hỏi trước đã dùng: Fast, bật hỏi trước cho cả chạy lệnh terminal và sửa tệp.

| Nguồn bằng chứng | Lệnh đã chạy | Kết quả đọc được |
|---|---|---|
| Bộ kiểm tra | `node kiem_tra.js 1` | 10/10 đạt; hỏng (nếu có): không có |
| Diff | `git status --short`, `git diff --stat` | Agent đụng các tệp: chỉ `todo.js` (`M todo.js`, 1 file changed, 21 insertions(+), 3 deletions(-)) |
| Chạy thật | `node todo.js add "Nộp báo cáo" --han 2026-12-20`, `node todo.js add "A" --han 2026-02-30` | Lần 1 in `Đã thêm #4: Nộp báo cáo (hạn 2026-12-20)`; lần 2 in `Ngày hạn không hợp lệ: "2026-02-30". Định dạng đúng là YYYY-MM-DD.` và thoát mã 1 |
| Bản lưu | `git diff --no-index ../ban_luu_b1.txt ../ban_sau_b1.txt` | Không in gì (mã thoát 0): hai bản giống hệt nhau trên dữ liệu cũ |

| Điều thấy | Quyết định | Vì sao |
|---|---|---|
| Không thấy chỗ hỏng | Giữ | `node kiem_tra.js 1` đạt 10/10, `git status --short` chỉ có `M todo.js`, hàm `isValidDate` kiểm tra ngày lịch bằng `Date.UTC` nên chặn được `2026-02-30`, việc không `--han` không lưu trường `due`, bản lưu dữ liệu cũ khớp 100%. |

Số lượt gửi cho agent: 1 | Số lần quay lui: 0 | Bộ kiểm tra ngay khi agent báo xong: 10/10 | Sau khi xử lý: 10/10

## Bước 2: list hiện hạn

- Chế độ và mức hỏi trước đã dùng: Fast, bật hỏi trước cho cả chạy lệnh terminal và sửa tệp.

| Nguồn bằng chứng | Lệnh đã chạy | Kết quả đọc được |
|---|---|---|
| Bộ kiểm tra | `node kiem_tra.js 2` | 14/14 đạt; hỏng (nếu có): không có |
| Diff | `git status --short`, `git diff --stat` | Agent đụng các tệp: chỉ `todo.js` (`M todo.js`, 1 file changed, 2 insertions(+), 1 deletion(-)) |
| Chạy thật | `node todo.js add "Nộp báo cáo" --han 2026-12-20`, `node todo.js done 4`, `node todo.js list` | In 3 việc cũ nguyên vẹn (`#1`..`#3` không có `(hạn ...)`) và dòng `#4 [x] Nộp báo cáo (hạn 2026-12-20)` |
| Bản lưu | `git diff --no-index ../ban_luu_b2.txt ../ban_sau_b2.txt` | Không in gì (mã thoát 0): hai bản giống hệt nhau trên dữ liệu cũ |

| Điều thấy | Quyết định | Vì sao |
|---|---|---|
| Không thấy chỗ hỏng | Giữ | `node kiem_tra.js 2` đạt 14/14, `git diff` chỉ sửa 2 dòng trong `list()`, dữ liệu cũ (`todos_cu.json`) khớp 100% với bản lưu, việc đã xong vẫn giữ hạn. |

Số lượt gửi cho agent: 1 | Số lần quay lui: 0 | Bộ kiểm tra ngay khi agent báo xong: 14/14 | Sau khi xử lý: 14/14

## Bước 3: lệnh due

- Chế độ và mức hỏi trước đã dùng: Fast, bật hỏi trước cho cả chạy lệnh terminal và sửa tệp.

| Nguồn bằng chứng | Lệnh đã chạy | Kết quả đọc được |
|---|---|---|
| Bộ kiểm tra | `node kiem_tra.js 3` | 20/20 đạt; hỏng (nếu có): không có |
| Diff | `git status --short`, `git diff --stat` | Agent đụng các tệp: chỉ `todo.js` (`M todo.js`, 1 file changed, 27 insertions(+), 3 deletions(-)) |
| Chạy thật | `node todo.js add "Nộp báo cáo" --han 2026-12-18`, `node todo.js add "Họp nhóm" --han 2026-12-20`, `node todo.js due 2026-12-20`, `node todo.js due 2026-13-40` | `due 2026-12-20` in `#4 [ ] Nộp báo cáo (hạn 2026-12-18, quá hạn)` và `#5 [ ] Họp nhóm (hạn 2026-12-20)`; `due 2026-13-40` in `Ngày không hợp lệ: "2026-13-40". Định dạng đúng là YYYY-MM-DD.` và thoát mã 1 |
| Bản lưu | `git diff --no-index ../ban_luu_b3.txt ../ban_sau_b3.txt` | Không in gì (mã thoát 0): hai bản giống hệt nhau trên dữ liệu cũ |

| Điều thấy | Quyết định | Vì sao |
|---|---|---|
| Không thấy chỗ hỏng | Giữ | `node kiem_tra.js 3` đạt 20/20, `git status --short` chỉ có `M todo.js`, `todayString()` dùng giờ địa phương của máy, `due` chỉ đọc không ghi `todos.json`, bản lưu dữ liệu cũ khớp 100%. |

Số lượt gửi cho agent: 1 | Số lần quay lui: 0 | Bộ kiểm tra ngay khi agent báo xong: 20/20 | Sau khi xử lý: 20/20
