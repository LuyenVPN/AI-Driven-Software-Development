# Nhật ký: thực thi ba task đầu của plan theo TDD

Mức AI: AI-0 khi viết test cốt lõi, chạy cho đỏ, đọc diff và commit; AI-2 khi giao agent viết code cho xanh.

Repo này dựng sẵn cho Bài 8 bằng `starter/setup-after-task3.js`: ba vòng Test 1 đến Task 3 là bản mẫu của người soạn (mã ở commit Task do người soạn viết thay agent). Bài 8 chỉ điền mục 4.

- Họ tên: ...
- Lớp: ...
- Antigravity IDE (bản, nếu xem được ở mục giới thiệu của IDE; không thấy thì ghi "không thấy"): không dùng ở ba vòng dựng sẵn
- Mô hình agent đang chọn trong ô nhập của agent: không dùng ở ba vòng dựng sẵn

- Plan dùng (bản mẫu của starter): bản mẫu `starter/sample-plan` do `starter/setup-repo.js` dựng
- Tệp plan: docs/plans/search-and-filter.md
- Plan có sẵn khối mã test do agent viết không (có hoặc không; có thì mình không chép): không
- `node ../check.mjs start todo-api` (dòng "Kết quả"): Kết quả: 13/13 mục đạt.

## 1. Ba vòng đỏ – xanh

| Task | Tệp test của mình | Số test mới | Dòng lỗi khi đỏ | Lượt gửi cho agent | Hộp hỏi xin quyền đã gặp (chọn gì) | `git diff --stat -- test/` sau khi agent làm | `npm run check` sau khi agent làm (tests, pass, fail) |
|---|---|---|---|---|---|---|---|
| 1 | `test/text.test.js` | 4 | `Cannot find module '../src/utils/text'` | 0 (dựng sẵn) | không | không in gì | Kiểm tên: 0 lỗi. tests 10, pass 10, fail 0 |
| 2 | `test/task-filter.test.js` | 7 | `Cannot find module '../src/utils/task-filter'` | 0 (dựng sẵn) | không | không in gì | Kiểm tên: 0 lỗi. tests 17, pass 17, fail 0 |
| 3 | `test/filter-tasks.test.js` | 6 | `TypeError: filterTasks is not a function` | 0 (dựng sẵn) | không | không in gì | Kiểm tên: 0 lỗi. tests 23, pass 23, fail 0 |

## 2. Test canh tiêu chí nào của spec

| Tên test | Task | Tiêu chí của spec |
|---|---|---|
| foldText: chữ hoa thành chữ thường, bỏ dấu (tiêu chí 2, 3) | 1 | 2, 3 |
| foldText: chữ đ thành d (tiêu chí 4) | 1 | 4 |
| foldText: bỏ khoảng trắng thừa ở đầu, cuối, giữa (tiêu chí 5) | 1 | 5 |
| foldText: rỗng, chỉ khoảng trắng hay không phải chuỗi thì ra chuỗi rỗng (tiêu chí 6) | 1 | 6 |
| parseTaskFilter: assignee_id sai dạng hoặc rỗng là lỗi (tiêu chí 14, 17) | 2 | 14, 17 |
| parseTaskFilter: ngày không có thật là lỗi (tiêu chí 15) | 2 | 15 |
| parseTaskFilter: khoảng hạn ngược là lỗi (tiêu chí 16) | 2 | 16 |
| parseTaskFilter: tham số lạ là lỗi, kể cả khi đi cùng tham số đúng (tiêu chí 18) | 2 | 18 |
| parseTaskFilter: done=maybe vẫn là lỗi như trước (tiêu chí 19) | 2 | 19 |
| filterTasks: tìm theo một phần tên, gõ không dấu (tiêu chí 1, 3) | 3 | 1, 3 |
| filterTasks: chữ đ gõ thành d (tiêu chí 4) | 3 | 4 |
| filterTasks: ô tìm rỗng trả đủ sáu việc (tiêu chí 6) | 3 | 6 |
| filterTasks: không có việc nào khớp thì ra mảng rỗng (tiêu chí 7) | 3 | 7 |
| filterTasks: kết hợp ô tìm, người phụ trách và done (tiêu chí 9, 10) | 3 | 9, 10 |
| filterTasks: khoảng hạn tính cả hai đầu, bỏ việc chưa có hạn (tiêu chí 11, 12) | 3 | 11, 12 |

## 3. Điều thấy ở điểm dừng

- Agent có sửa, xóa hay thêm tệp trong `test/` không (xem bằng `git diff --staged --stat -- test/`)? Mình đã làm gì: không (dựng sẵn).
- Hộp hỏi xin quyền nào hiện ra, mình chọn gì (không có hộp nào thì ghi "không"): không (dựng sẵn).
- Danh sách tệp agent đổi (`git diff --stat`) có khớp mục Files của task không? Tệp nào ngoài danh sách: khớp.
- Agent có làm sang task sau, hay tự commit không: không.
- Chỗ plan không khớp khi chạy (ví dụ dòng `Expected` của plan cũ): plan ghi `pass 6`, chạy thật ra `pass 10`, `pass 17`, `pass 23`.

## 4. Nâng cao: test trường hợp biên (bỏ trống nếu không làm)

| Tên test biên | Tiêu chí hoặc câu của spec | Bản sai cố ý bắt được (chép từ `node ../check.mjs advanced todo-api`) |
|---|---|---|
| ... | ... | ... |
