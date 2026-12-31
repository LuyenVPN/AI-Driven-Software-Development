# Bài 6: Nhật ký giao agent dọn src/pricing.js từng bước

- Họ tên: loccloccc (tên tài khoản GitHub)
- Lớp: CNTT4
- Mô hình agent hiển thị trong ô trò chuyện của Antigravity (ghi "không thấy" nếu không có, ghi "tự dọn tay" nếu hết lượt): không dùng Antigravity; dùng Claude Code, mô hình Claude Opus 5.6
- Mô hình quyền đang chọn (Request Review, Auto hay Turbo): Auto (chế độ tự động của Claude Code, không phải Request Review)

Mức AI: agent viết mã dọn, chạy điểm dừng và commit theo lời giao trọn gói của người giao. Ba bước làm lần lượt trong một hội thoại, không mở hội thoại mới cho mỗi bước. Mỗi bước chỉ commit sau khi điểm dừng xanh.

| Bước | Việc giao agent | `npm test` sau bước (tests, pass, fail) | Điểm dừng | Quyết định | Mã commit hoặc lệnh restore |
|---|---|---|---|---|---|
| 1 | Đặt tên rõ nghĩa cho `k`, `t`, `m`, `s` thành `kg`, `total`, `itemCount`, `line`; đổi `==` thành `===` | 15, 15, 0 | `npm test` xanh; `git status --short` chỉ có `src/pricing.js`; `git diff --stat -- test/` trống; `git log --oneline -3` chưa có commit lạ | Commit | `c8d821f` |
| 2 | Gom ba khối tính tiền theo kg của `calculatePrice` vào bảng giá `KG_SERVICES` | 15, 15, 0 | `npm test` xanh; `git status --short` chỉ có `src/pricing.js`; `git diff --stat -- test/` trống; `git log --oneline -3` chỉ thêm bước 1 | Commit | `9269aa5` |
| 3 | Cho `invoiceLine` dùng chung bảng giá, thêm tên dịch vụ vào bảng | 15, 15, 0 | `npm test` xanh; `git status --short` chỉ có `src/pricing.js`; `git diff --stat -- test/` trống | Commit | `c66ecb5` |

- Hộp hỏi xin quyền nào đã hiện ra, em chọn gì: không ghi nhận hộp hỏi nào khi dọn, vì Claude Code chạy ở chế độ tự động
- Agent có sửa `test/`, sửa tệp khác, hay tự commit không? Em kiểm bằng lệnh nào: không sửa `test/`, không sửa tệp khác, kiểm bằng `git status --short` và `git diff --stat -- test/`. Agent có commit, vì lời giao yêu cầu hoàn thành, commit và push; đây là chỗ khác với cách làm trong đề.

Ghi thêm:

- Không có bước nào đỏ nên không có dòng Restore.
- Ngoài bộ test, mỗi bước còn được so với bản gốc bằng 14.784 lời gọi (cân bằng 0, âm, rỗng, dạng chuỗi, dịch vụ lạ): 0 khác biệt.
- Có một khác biệt do đổi `==` thành `===`: `service` gửi dạng mảng `["dry_clean"]` trước được hiểu là giặt khô, nay bị coi là dịch vụ lạ và trả -1. Bộ test không có trường hợp này, và dữ liệu bình thường luôn là chuỗi.
- Hai chỗ lạ được giữ nguyên: thành viên đúng 5 kg hoặc 5 món không được giảm; dịch vụ lạ trả -1.
- Khối giặt khô chưa gom vào bảng giá vì tính theo món, nằm ngoài ba bước được giao.
