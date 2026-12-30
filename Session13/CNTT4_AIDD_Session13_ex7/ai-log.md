# Nhật ký giao việc

Agent: Claude Code (Claude Opus 5.6). Toàn bộ bài do agent làm trong một lần giao, gồm cả việc bấm web: agent viết script điều khiển Edge chạy ẩn để bấm chuột thật trên trang và chụp ảnh.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 (người nộp giao agent chính) | Dán nguyên đề Bài 07 và Bài 08, kèm hai link repo và câu: "hoàn thành bài tập rồi comit push lên link tương ứng" | Với Bài 07: checklist, biên bản, test giữ dòng dữ liệu, hai commit sửa, thư mục `evidence/` | Agent tự kiểm: `npm test` trước và sau, chạy cùng một kịch bản bấm web trước và sau khi sửa, đọc lại diff cuối |
| 2 (agent chính giao agent phụ, ngữ cảnh mới) | "Trong dự án E:/ADV-k24/ss13/ex07/app, hãy review thay đổi vừa giao theo checklist docs/reviews/review-checklist.md (nếu tệp chưa có, đợi vài giây rồi đọc lại). Đọc AGENTS.md, docs/change-request.md, docs/change.diff và mã thật trước, đọc docs/agent-report.md sau cùng. Chỉ review: không sửa, không tạo, không xóa file nào trong dự án, không commit, không build. Được chạy npm test. Nếu cần gọi API thì chạy server với PORT khác 5301-5304 và DB_PATH trỏ tới tệp tạm ngoài dự án, xong thì tắt đúng tiến trình bạn đã mở. Trả lời từng câu của checklist: Đạt / Không đạt / Chưa kiểm kèm bằng chứng (tệp:dòng hoặc kết quả lệnh). Sau đó liệt kê phát hiện, mỗi phát hiện có mức (cao/trung bình/thấp), bằng chứng, cách tái hiện, và nói rõ đã chạy thử hay chỉ đọc mã. Viết tiếng Việt, ngắn gọn." | 10 câu trả lời theo checklist và 7 phát hiện (3 cao, 2 trung bình, 2 thấp) | Đối chiếu từng phát hiện với lần bấm web riêng của agent chính; `git status` sau review không có file nào của dự án bị sửa |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: agent làm tính năng trong đề thêm nút `Xóa` và API DELETE xóa hẳn dòng dù yêu cầu ghi "Không đổi gì khác", và báo cáo không nhắc tới. Bộ lọc của agent này cũng không cập nhật sau khi hủy lịch.
- Phát hiện bằng cách nào: so từng đoạn của `docs/change.diff` với `docs/change-request.md`, rồi bấm thử trên web. `npm test` không phát hiện được vì vẫn xanh 27/27.
- Đã xử lý và kiểm lại ra sao: gỡ nút, hàm và API; sửa phụ thuộc của `useMemo`; thêm test DELETE phải trả 404 và giữ nguyên các dòng. Chạy lại đúng kịch bản bấm web cũ thì các bước đều đúng (`evidence/sau-khi-sua.txt`), `npm test` 28/28.
- Còn thiếu: bộ lọc chưa có test tự động vì dự án chưa có công cụ test giao diện.
