## C3. Bảng trường hợp cho bộ lọc sắp đến hạn

- Mức AI: AI-0 (tự lập bảng; không nhờ AI)
- Mức: Cơ bản (bắt buộc khi được giao)
- Kiến thức: định nghĩa và bảng trường hợp viết trước khi xem mã, lỗi sáng sớm theo giờ UTC (Lesson 01)

**Bối cảnh.** Chị Linh cần thêm mục "Sắp đến hạn". Định nghĩa: **việc sắp đến hạn là việc chưa xong, có hạn là hôm nay hoặc ngày mai theo giờ máy**. Lần này Nam làm theo mức 2: lập bảng trường hợp trước, agent viết hàm `dueSoon` sau. Bảng chỉ có ích khi nó làm lộ được bản sai, kể cả bản trông đúng lúc 09:00 sáng.

**Yêu cầu.** Hoàn thành mảng `cases` trong `starter/script.js`: ít nhất 4 hàng, mỗi hàng một thời điểm thử và kết quả mong đợi theo định nghĩa. Chọn thời điểm sao cho bảng bắt được các bản sai mà một agent hay viết. Trong `tra_loi.md`, ghi lý do chọn từng hàng (một câu mỗi hàng).

**Đầu vào.** `starter/script.js`: danh sách T1-T8 trong mã nền, hàng mẫu đầu tiên đã điền.

**Đầu ra.** `script.js` có bảng hoàn chỉnh, `tra_loi.md`. Hàng mẫu:

| Tên hàng | Thời điểm | Mong đợi |
|---|---|---|
| A 09:00 07/12 | `new Date(2026, 11, 7, 9, 0)` | `'T2,T4,T6'` |
| ... | ... | ... |

**Tự kiểm.** Trong thư mục `C3`, chạy `node kiem_tra.js`.
