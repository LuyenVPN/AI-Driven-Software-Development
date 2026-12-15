# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Đọc `booking-window.md` và đối chiếu với `team-answers.md`. Tìm các quyết định còn bỏ ngỏ, yêu cầu tự thêm, nội dung mâu thuẫn và thông tin còn thiếu. Lập bảng ghi rõ câu gốc, loại vấn đề và cách sửa. Không chỉnh sửa file. | Bảng liệt kê các vấn đề trong spec và đề xuất cách xử lý. | Đối chiếu từng vấn đề với `team-answers.md`. |
| 2 | Dựa trên kết quả review và `team-answers.md`, hãy cập nhật `booking-window.md`. Giữ nguyên các quyết định đã chốt, giải quyết các điểm chưa rõ và giải thích những quyết định tự bổ sung. Không sửa `team-answers.md`, không viết code. | Bản spec đã cập nhật và báo cáo các nội dung thay đổi. | Đọc lại toàn bộ spec và so sánh với các quyết định trong `team-answers.md`. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chỉ đổi giờ, không đổi ngày | Không cần kiểm tra lại giới hạn. | Ngày đặt phòng không thay đổi. |
| Thay đổi ngày của lịch đã đặt | Phải kiểm tra giới hạn 14 ngày. | Tránh tạo lịch mới nằm ngoài khoảng cho phép. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Agent tự đưa ra quy tắc rằng thay đổi ngày của lịch đã đặt phải kiểm tra giới hạn 14 ngày, trong khi `team-answers.md` chưa đề cập trường hợp này.
- Phát hiện bằng cách nào: Đối chiếu phần chỉnh sửa lịch trong spec với các quyết định đã chốt và nhận ra đây là quyết định mới do agent đề xuất.
- Đã xử lý và kiểm lại ra sao: Xem đây là quyết định cần tự chốt, giữ lại với lý do rõ ràng. Đọc lại spec để đảm bảo không mâu thuẫn với các quyết định nghiệp vụ còn lại.