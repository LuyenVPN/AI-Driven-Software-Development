# Nhật ký tìm kiếm và lọc

Bài luyện tập của Đặng Văn Luyện. Hội thoại dưới đây do Codex mô phỏng theo dữ liệu mẫu ngày 16/12/2026. Các câu gắn tên Hà hoặc chị Linh lấy từ `starter/requester-notes.md`.

- Họ tên: Đặng Văn Luyện
- Bản Antigravity: chưa mở Antigravity.
- Preset quyền: chưa kiểm tra trên Antigravity.

## 1. Nhật ký brainstorm

| Lượt | Agent hỏi hoặc đề xuất | Loại | Mình trả lời | Nguồn câu trả lời |
|---|---|---|---|---|
| 1 | Hà cần dùng tìm kiếm và bộ lọc ở đâu trên app? | Câu mở | Hà: App sắp có màn hình "Việc của nhóm" với một ô tìm việc và mấy nút lọc. | Lời Hà |
| 2 | Nên khớp chính xác hay tìm theo một phần tên và hỗ trợ không dấu? Mình đề xuất cách thứ hai. | Lựa chọn | Hà: Ô tìm là tìm theo tên việc, gõ một phần tên là phải ra. Người dùng gõ trên điện thoại nên hay gõ không dấu ("dang nhap"), có lúc để Caps Lock, có lúc thừa dấu cách ở đầu, ở cuối hay giữa hai chữ. | Lời Hà |
| 3 | Các bộ lọc dùng riêng hay kết hợp để kết quả phải thỏa tất cả? Mình đề xuất kết hợp. | Lựa chọn | Hà: Nút lọc gồm: theo người phụ trách (app có sẵn số của từng thành viên), xong hay chưa xong (cái này API đã có rồi), và theo hạn "từ ngày ... đến ngày ...". Người dùng hay bật nhiều nút cùng lúc, kết quả phải thỏa hết các nút đang bật. | Lời Hà |
| 4 | Chọn mở rộng GET /tasks hay tạo route mới? Mình đề xuất mở rộng route hiện có để app tiếp tục dùng cùng định dạng phản hồi. | Cách làm | Chọn mở rộng GET /tasks. | Đồng ý đề xuất |
| 5 | Mình sẽ giữ thứ tự gốc, kết hợp các bộ lọc và bỏ việc không hạn khi có cận ngày. Điều gì sai hoặc còn thiếu? | Trình bày lại | Chị Linh: Sáng thứ Hai chị họp nhóm, chị cần xem việc của từng người có hạn trong tuần đó. Việc chưa đặt hạn thì không tính là việc có hạn trong tuần. | Lời chị Linh |
| 6 | Mình dự kiến q rỗng trả 400 như bộ lọc ngày rỗng. Điều gì sai hoặc còn thiếu? | Trình bày lại | Hà: Khi người dùng xóa hết chữ trong ô tìm, app vẫn gửi tham số tìm với giá trị rỗng. Lúc đó hiện cả danh sách như chưa tìm. | Lời Hà |
| 7 | Mình sửa lại để q rỗng bỏ qua tìm kiếm, tham số lạ trả INVALID_QUERY, không khớp trả mảng rỗng. Điều gì sai hoặc còn thiếu? | Trình bày lại | Đồng ý. Ghi spec và dừng trước bước lập plan. | Đồng ý đề xuất |

## 2. Quyết định đã chốt

- Tìm theo một phần tên việc, hỗ trợ không dấu, chữ hoa và khoảng trắng thừa (lời Hà).
- Ô tìm chỉ tìm tên việc (lời chị Linh).
- Mọi bộ lọc bật đồng thời đều phải thỏa (lời Hà).
- Việc không có hạn bị loại khi lọc theo cận ngày (lời chị Linh).
- Tìm rỗng bỏ qua tìm kiếm. Không có kết quả trả mảng rỗng (lời Hà).
- Tham số lạ trả lỗi, giữ hình dạng phản hồi (lời Hà).
- Giữ thứ tự hiện tại, chưa phân trang (lời chị Linh).

## 3. Duyệt spec

- Tên tệp spec: `docs/specs/task-search-filter.md`.
- `node check.mjs spec`: 7/7 mục. Kết quả đầu ra mong đợi được suy từ dữ liệu gốc.
- Trên mã gốc, `GET /tasks?q=dang nhap` trả 200 và đủ sáu việc.

## 4. Lập plan

- Tên tệp plan: `docs/plans/task-search-filter.md`.
- `node check.mjs plan`: 7/7 mục, độ phủ máy đếm 20/21.
- Tách tìm kiếm, kiểm tham số và lọc người, lọc ngày, tài liệu và hồi quy.

## 5. Số liệu

| Phần | Lượt gửi cho agent | Lần từ chối xin quyền | Agent có sửa src/ hay test/ không |
|---|---|---|---|
| Brainstorm | 7 lượt mô phỏng | 0 | Không |
| Plan | 1 lượt mô phỏng | 0 | Không |

Số lượt Antigravity thực tế là 0. Plan được soạn từ spec đã chốt trong bài mô phỏng.
