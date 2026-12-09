## N2. Danh sách lệnh kiểm chứng trước khi nhận bàn giao

- Mức AI: AI-0 (tự viết danh sách; không nhờ AI)
- Mức: Nâng cao (bắt buộc khi được giao)
- Kiến thức: tiêu chí hoàn thành là lệnh kèm kết quả, ba nguồn bằng chứng, chạy cả lệnh cũ, diff thấy thay đổi ngoài yêu cầu (Lesson 02, 04)

**Bối cảnh.** Nam đã gửi agent yêu cầu trong `starter/yeu_cau.md`. Lần trước Nam nhận bản agent vì "trông ổn", tới thứ Sáu chị Linh mới thấy lỗi. Lần này, trước khi đọc bản agent, Nam viết sẵn danh sách lệnh kiểm chứng: lệnh nào cũng chạy được, kết quả cho đạt hoặc chưa đạt, ai chạy cũng như nhau.

**Yêu cầu.** Viết mảng `checks` trong `starter/kiem_chung.js` từ mục tiêu, bối cảnh, ràng buộc của yêu cầu. Danh sách đạt khi nó nhận bản làm đúng yêu cầu và không nhận bản nào vi phạm yêu cầu. Script tự kiểm chạy danh sách của bạn trên sáu bản agent đã giao (một bản đúng, năm bản sai, bạn không được xem trước). Trong `tra_loi.md`, với mỗi lệnh ghi một câu: nó kiểm ý nào của yêu cầu, thuộc nguồn bằng chứng nào (test, diff, chạy ứng dụng).

**Đầu vào.** `starter/yeu_cau.md`, `starter/kiem_chung.js`; repo thử `todo-n2` (chạy `node tao_repo.js` trong `starter`).

**Đầu ra.** `kiem_chung.js`, `tra_loi.md`. Ví dụ một phần tử:

| Khóa | Giá trị |
|---|---|
| `command` | `'node src/app.js 2026-12-11'` |
| `expect` | `'Việc chưa giao:'` |

**Tự kiểm.** Trong thư mục `N2`, chạy `node kiem_tra.js`. Mỗi bản sai không bị danh sách bắt là một mục chưa đạt.
