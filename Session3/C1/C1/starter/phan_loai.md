# Phân loại thông tin trước khi giao việc

Việc: thêm phần "Việc chưa giao" vào báo cáo tuần.

- Cột Agent: ghi `Đọc được` hoặc `Phải hỏi`.
- Cột Nguồn: nếu Đọc được, ghi tệp và dòng trong `todo-app` theo dạng `src/tasks.js:3`; nếu Phải hỏi, ghi câu bạn sẽ hỏi chị Linh, kết thúc bằng dấu chấm hỏi.
- Không sửa cột "Thông tin Nam cần".

| # | Thông tin Nam cần | Agent | Nguồn |
|---|---|---|---|
| 1 | Việc nào đang chưa có người phụ trách | Đọc được | `src/tasks.js:7` |
| 2 | Nhóm có những ai | Đọc được | `src/team.js:1` |
| 3 | Việc thế nào thì tính là quá hạn | Đọc được | `src/filters.js:9` |
| 4 | Báo cáo chung tính theo mấy giờ trong ngày | Đọc được | `src/app.js:6` |
| 5 | Bảng tính của chị Linh đọc những dòng nào của báo cáo | Phải hỏi | Bảng tính của chị đang đọc cố định theo số thứ tự dòng nào trong báo cáo ạ? |
| 6 | Phần mới đặt ở đâu trong báo cáo | Phải hỏi | Chị muốn đặt phần "Việc chưa giao" ở đầu, giữa hay cuối báo cáo tuần ạ? |
| 7 | Việc đã xong mà chưa có người thì có ghi vào phần mới không | Phải hỏi | Những việc đã hoàn thành nhưng chưa gán người phụ trách thì có cần hiển thị trong phần mới không ạ? |
| 8 | Chị Linh cần phần này để làm gì | Phải hỏi | Chị cần thêm phần "Việc chưa giao" để phục vụ mục đích gì ạ? |