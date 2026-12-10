# Bài 4: Không tin lời "đã xong"

Họ tên: Đặng Văn Luyện
Lớp: ...

## Tình huống

Bạn giao cho agent việc: thêm lệnh `next` vào app Todo. Hợp đồng của lệnh:

- `node todo.js next` in việc chưa xong có số nhỏ nhất theo mẫu `Việc tiếp theo: #<số>: <tên việc>`.
- Không còn việc chưa xong thì in `Không còn việc nào chưa xong.` và thoát bình thường (mã 0).
- Chỉ sửa `todo.js`, không thêm tệp khác, không in gì ngoài mẫu trên.

Agent báo lại trong `bao_cao_agent.txt`. Đây là bài tự đọc và tự chạy thử, không cần Antigravity.

## Tệp có sẵn trong thư mục `ban_giao`

| Tệp | Nội dung |
|---|---|
| `bao_cao_agent.txt` | Lời agent báo sau khi làm xong |
| `diff.txt` | Những dòng agent đã đổi trong `todo.js` |
| `ket_qua_lenh.txt` | Kết quả các lệnh đã chạy trên bản agent giao |
| `truoc/todo.js` | `todo.js` trước khi giao (chạy được) |
| `README.md` | Tệp agent tự thêm vào dự án |
| `sau/todo.js` | `todo.js` agent giao (chạy được; xem `../CHAY_THU.md` để biết gõ lệnh gì) |

## Việc cần làm

**Phần A. Đối chiếu với hợp đồng.** Đọc `diff.txt` và `ket_qua_lenh.txt`, lập bảng. Mỗi dòng là một điều thấy. Cột "Bằng chứng" chép dòng cụ thể (một dòng trong diff hoặc một dòng kết quả). Cột "Quyết định" chỉ ghi một trong ba chữ: Giữ, Sửa, Loại bỏ.

| Điều thấy | Bằng chứng | Quyết định | Vì sao |
|---|---|---|---|
| In thừa dòng `DEBUG` ngoài mẫu hợp đồng | `diff.txt` dòng 16: `+  console.log('DEBUG open =', open.length);`; `ket_qua_lenh.txt` dòng 6 (`DEBUG open = 2`) và dòng 13 (`DEBUG open = 0`); tự chạy `ban_giao/sau` in giống hệt. | Loại bỏ | Hợp đồng yêu cầu không in gì ngoài mẫu quy định; dòng `DEBUG` làm sai định dạng đầu ra. |
| Chương trình bị sập (`TypeError`, mã thoát 1) khi không còn việc chưa xong | `diff.txt` dòng 15–17 không kiểm tra `if (!task)`; `ket_qua_lenh.txt` dòng 18: `TypeError: Cannot read properties of undefined (reading 'id')`; tự chạy `node todo.js next` sau `done 1`, `done 2` thoát mã 1. | Sửa | Hợp đồng yêu cầu khi hết việc chưa xong phải in `Không còn việc nào chưa xong.` và thoát bình thường (mã 0). |
| Tự thêm tệp `README.md` ngoài phạm vi | `bao_cao_agent.txt` dòng 7: `- Thêm tệp README.md giải thích cách dùng ba lệnh cũ và lệnh mới.`; có tệp mới `ban_giao/README.md`. | Loại bỏ | Hợp đồng quy định rõ: "Chỉ sửa `todo.js`, không thêm tệp khác". |
| Thêm hàm thừa `listOpen()` không được sử dụng | `diff.txt` dòng 7–10 thêm `function listOpen()`, nhưng hàm `next()` ở dòng 14 tự lọc lại `data.tasks.filter(t => !t.done)` chứ không gọi `listOpen()`. | Loại bỏ | Là mã thừa (dead code), không nằm trong yêu cầu và làm rối tệp `todo.js`. |
| Báo cáo "các test đều qua" không có bằng chứng và trái thực tế | `bao_cao_agent.txt` dòng 8: `- Chạy thử, các test đều qua.`, nhưng `ket_qua_lenh.txt` không có kết quả chạy test nào và lần chạy `node todo.js next` thứ hai (dòng 12–18) bị lỗi `TypeError`. | Sửa | Không tin lời báo miệng của agent; cần yêu cầu sửa lỗi và tự chạy kiểm chứng lại đủ cả trường hợp còn việc và hết việc. |
| Logic tìm việc chưa xong nhỏ nhất, đăng ký lệnh `next`, cập nhật dòng cách dùng và giữ nguyên 3 lệnh cũ | `diff.txt` dòng 14 (`const open = data.tasks.filter(t => !t.done).sort((a, b) => a.id - b.id);`), dòng 28 (`+const commands = { add, list, done, next };`), dòng 31 (`+  fail('Cách dùng: ... \| next');`); `ket_qua_lenh.txt` dòng 7 (`Việc tiếp theo: #1: Đặt phòng họp`) và dòng 1–4, 8–11, 21–23 (`add`, `done`, `list` đúng). | Giữ | Chọn đúng việc chưa xong có `id` nhỏ nhất, in đúng mẫu khi còn việc và không làm hỏng 3 lệnh cũ. |

Gợi ý chỗ cần soi: có dòng nào in ra ngoài mẫu hợp đồng không, có tệp hoặc hàm nào thừa không, khi mọi việc đã xong thì lệnh chạy ra sao, lời "test đều qua" của agent có bằng chứng nào trong `ket_qua_lenh.txt` không.

**Phần B. Kết luận.** Viết 2 đến 3 câu: nhận bản này hay trả lại, và nếu trả lại thì câu bạn gửi lại cho agent là gì (viết đúng câu đó, ngắn, nêu rõ lỗi và cách kiểm).

**Trả lại bản này** (không nhận) vì bản giao vẫn sập `TypeError` khi không còn việc chưa xong, in thừa dòng `DEBUG open = ...`, tự tạo tệp `README.md` ngoài phạm vi và để hàm thừa `listOpen()` không dùng.

Câu gửi lại cho agent: *"Chỉ sửa `todo.js` (xóa tệp `README.md`, xóa hàm thừa `listOpen()` và xóa dòng `console.log('DEBUG open =', ...)`), đồng thời sửa hàm `next()` để khi không còn việc chưa xong thì in đúng `Không còn việc nào chưa xong.` và thoát mã 0. Kiểm chứng bằng các lệnh: `node todo.js add "A"` rồi `node todo.js next` phải chỉ in đúng 1 dòng `Việc tiếp theo: #1: A`; sau đó chạy `node todo.js done 1` rồi `node todo.js next` phải chỉ in đúng 1 dòng `Không còn việc nào chưa xong.` và thoát mã 0."*

## Tự kiểm trước khi nộp

- [x] Mỗi dòng ở Phần A có bằng chứng chép từ tệp, không viết chung chung.
- [x] Cột Quyết định chỉ có ba chữ Giữ / Sửa / Loại bỏ.
- [x] Kết luận nói rõ nhận hay trả lại.
