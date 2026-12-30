# Nhật ký giao việc

Agent: Claude Code (Claude Opus 5.6). Toàn bộ bài do agent làm trong một lần giao, gồm cả việc bấm web: agent viết script điều khiển Edge chạy ẩn để bấm chuột thật trên trang và chụp ảnh.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Dán nguyên đề Bài 07 và Bài 08, kèm hai link repo và câu: "hoàn thành bài tập rồi comit push lên link tương ứng" | Với Bài 08: tái hiện lỗi, thử đổi thứ tự, commit test trượt `5f8bc4d`, commit sửa `a3ac3d0`, `answers.md`, thư mục `evidence/` | Agent tự kiểm: `npm test` trước và sau khi sửa, làm lại các bước trên web, chạy `find-overlaps.js` trên CSDL cũ và mới. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: lần đầu kiểm lại sau khi sửa, script bấm web của agent dừng giữa chừng, nên chưa có bằng chứng cho hai nút `Hủy thao tác` và `Đặt các tuần còn trống`.
- Phát hiện bằng cách nào: script báo lỗi không tìm thấy thẻ phòng. Nguyên nhân là hộp thoại hỏi trùng lịch (chỉ xuất hiện sau bản sửa) còn mở và che thanh điều hướng. Lỗi nằm ở script, không nằm ở web.
- Đã xử lý và kiểm lại ra sao: cho script bấm `Hủy thao tác` trước khi chuyển màn, chạy lại từ CSDL mới. Kết quả đủ các bước ở `evidence/sau-khi-sua.txt`: hủy thì không thêm lịch nào, đồng ý thì đặt 3 buổi và còn 0 cặp trùng.
