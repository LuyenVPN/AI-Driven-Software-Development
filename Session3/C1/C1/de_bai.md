## C1. Agent đọc được gì, phải hỏi gì

- Mức AI: AI-0 (tự đọc mã, tự phân loại; không nhờ AI)
- Mức: Cơ bản (bắt buộc khi được giao)
- Kiến thức: ba nguồn của kết quả sai, điều agent không đọc được, hỏi người cần kết quả trước khi giao (Lesson 01)

**Bối cảnh.** Chị Linh nhắn Nam: "Báo cáo tuần thêm phần việc chưa giao giúp chị." Trước khi giao cho agent, Nam liệt kê tám thông tin cần biết. Agent mở đúng thư mục `todo-app` thì đọc được code, test, dữ liệu, lịch sử commit; nó không đọc được điều trong đầu chị Linh hay điều đã nói trong buổi họp.

**Yêu cầu.** Điền bảng trong `starter/phan_loai.md`. Cột Agent ghi `Đọc được` hoặc `Phải hỏi`. Cột Nguồn: thông tin đọc được thì ghi tệp và dòng trong `starter/todo-app` có thông tin đó; thông tin phải hỏi thì ghi câu sẽ hỏi chị Linh. Trong `tra_loi.md`, viết 2-3 câu: nếu Nam giao luôn mà không hỏi, agent phải đoán những gì, chỗ sai khi đó thuộc nguồn nào.

**Đầu vào.** `starter/phan_loai.md`, thư mục `starter/todo-app` (ứng dụng Todo cuối Lesson 03).

**Đầu ra.** `phan_loai.md` đã điền, `tra_loi.md`. Hai dòng ví dụ (không nằm trong tám dòng của bảng):

| Thông tin | Agent | Nguồn |
|---|---|---|
| Bộ test kiểm những dòng nào của báo cáo | Đọc được | `test/report.test.js:6` |
| Chị Linh muốn đọc báo cáo trên điện thoại hay máy tính | Phải hỏi | Chị đọc báo cáo trên điện thoại hay máy tính? |

**Tự kiểm.** Trong thư mục `C1`, chạy `node kiem_tra.js`.
