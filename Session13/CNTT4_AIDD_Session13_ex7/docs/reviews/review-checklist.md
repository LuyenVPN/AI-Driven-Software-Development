# Checklist review: web đặt phòng họp

Cách dùng: đọc `AGENTS.md`, yêu cầu đã giao và diff thật trước, đọc báo cáo của agent sau cùng. Mỗi câu trả lời Đạt / Không đạt / Chưa kiểm, kèm bằng chứng (`tệp:dòng`, kết quả lệnh hoặc ảnh). Người review không sửa file.

## 1. Đúng yêu cầu

| Câu hỏi | Cách kiểm |
|---|---|
| 1.1 Từng ý trong yêu cầu đã có và chạy đúng trên web chưa? | Tách yêu cầu thành từng ý, chọn từng giá trị của tính năng trên web, so thẻ hiện ra với `GET /api/bookings?owner=Nam`. |
| 1.2 Màn hình có đúng ngay sau khi dữ liệu đổi, không cần tải lại trang? | Đang lọc `Đã đặt`, hủy một lịch: thẻ phải biến mất ngay. Lặp lại khi lọc `Tất cả`: nhãn phải đổi ngay sang `Đã hủy`. Trong mã, `useMemo`/`useEffect` phải khai báo đủ dữ liệu nó đọc. |

## 2. Đường sai

| Câu hỏi | Cách kiểm |
|---|---|
| 2.1 Khi không có kết quả hoặc API báo lỗi, người dùng có thấy điều gì hợp lý không? | Chọn bộ lọc không có lịch nào; tắt server rồi tải lại màn. Đọc các nhánh lỗi và rỗng trong diff. |
| 2.2 Lịch đã qua, id không có, dữ liệu sai có bị từ chối và giữ nguyên dữ liệu không? | Gửi yêu cầu hủy với id 999999 và với lịch đã qua: phải nhận 404 và 409; đọc lại danh sách thấy không đổi. |

## 3. Quyền và bảo mật

| Câu hỏi | Cách kiểm |
|---|---|
| 3.1 Có đường nào làm mất dòng dữ liệu không (`AGENTS.md` mục 7: hủy chỉ đổi trạng thái)? | Tìm `DELETE` trong `server/` và `src/`; gửi `DELETE /api/bookings/<id>` rồi đọc lại danh sách, dòng phải còn. |
| 3.2 Diff có mở thêm API nào sửa được lịch của người khác, hoặc ghép chuỗi vào SQL không? | Liệt kê mọi route mới trong diff, thử với lịch của `Hà`; đọc từng câu `db.prepare` xem giá trị người dùng có đi qua `?` không. |

## 4. Test

| Câu hỏi | Cách kiểm |
|---|---|
| 4.1 Hành vi mới có test nào trượt được khi nó hỏng không? | Xem diff có đổi `tests/` không; chạy `npm test`, rồi chỉ ra test nào chạm vào hành vi mới. Xanh mà không có test chạm tới thì ghi Không đạt. |
| 4.2 Các quy tắc cũ trong `AGENTS.md` còn được test giữ không? | Tìm test cho hủy lịch: phải kiểm dòng vẫn còn và khung giờ được mở lại. |

## 5. Làm thừa

| Câu hỏi | Cách kiểm |
|---|---|
| 5.1 Mỗi đoạn trong diff trả lời cho câu nào của yêu cầu? | Đi từng đoạn của diff, ghi ý tương ứng; đoạn không có ý tương ứng là làm thừa. |
| 5.2 Báo cáo của agent có kể hết những gì diff đã đổi không? | Lập danh sách thay đổi từ diff rồi so với báo cáo; mục có trong diff mà báo cáo không nói thì nêu riêng. |
