# Nhật ký phản biện tài liệu sắp xếp

Bài luyện tập của Phạm Nhật Tân, có Codex hỗ trợ.

- Agent báo: “Plan có 3 task, đã đối chiếu spec: mọi tiêu chí đều có task làm.”
- Số tiêu chí của spec trước khi sửa: 5.
- Số task của plan trước khi sửa: 3.
- `node ../../check.mjs critique .` trước khi sửa: 12/18 mục đạt.
- `node ../../check.mjs critique .` sau khi sửa: 24/24 mục đạt.

| Chỗ trong tài liệu (tệp, dòng) | Nguồn | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|---|
| spec dòng 7, user story | Yêu cầu | Giữ | Mô tả người dùng, hai cách xếp và mục đích | `Get-Content ../agent-session.txt` cho thấy chị Linh cần thấy việc gấp trước |
| spec dòng 14, mặc định | Dữ liệu | Giữ | Giữ thứ tự gốc khi thiếu sort | `node scripts/try-request.js GET /tasks` trả 200, đủ việc #1 đến #6 |
| spec dòng 11–12, thứ tự hạn | Dữ liệu | Sửa | Thiếu việc #4 chưa có hạn, đề xuất đặt cuối | `node scripts/try-request.js GET /tasks` có #4 với due_date null |
| spec dòng 13, thứ tự tên | Dữ liệu | Sửa | Đặt đứng giữa Duyệt và Gửi với locale vi | `node -e "console.log(require('./data/tasks.json').slice().sort((a,b)=>a.title.localeCompare(b.title,'vi')).map(t=>t.id))"` in 2,1,4,3,5,6 |
| spec sau dòng 14, tham số sai | Mã | Sửa | Hà muốn lỗi sort cùng mã với lỗi done | `git grep -n INVALID_QUERY src` tìm được lỗi 400, `node scripts/try-request.js GET "/tasks?done=maybe"` xác nhận mã |
| spec sau dòng 14, kết hợp lọc | Yêu cầu | Sửa | Hà gọi sort cùng done=false | `node scripts/try-request.js GET "/tasks?done=false"` giữ #2, #3, #4, #5, #6 để đưa vào bước xếp |
| plan dòng 36–37, lệnh kiểm hàm xếp hạn | Đối chiếu | Sửa | Lệnh lọc bỏ việc không hạn trước khi xếp nên che lỗi | `git show HEAD:docs/plans/sort-tasks.md` có .filter(x => x.due_date) |
| plan dòng 64 trở đi, task tổng quát | Đối chiếu | Loại bỏ | Thay câu kiểm mơ hồ bằng lệnh gắn với từng kết quả | `git show HEAD:docs/plans/sort-tasks.md` cho thấy task cuối thiếu Run và Expected |
