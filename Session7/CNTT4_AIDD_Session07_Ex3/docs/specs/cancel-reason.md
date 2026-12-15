# Spec: Ghi lý do khi hủy lịch

## Vấn đề
Lễ tân không biết vì sao một lịch bị hủy.

## Phạm vi
- Làm: nhập lý do khi hủy lịch ở màn "Lịch của tôi"; lưu cùng lịch đã hủy.
- Không làm: sửa lý do sau khi hủy; màn xem lịch đã hủy; gửi thông báo.

## Hành vi
Bấm "Hủy lịch", nhập lý do, bấm "Chắc chắn hủy".

## Trường hợp biên
- Lý do để trống hoặc chỉ chứa dấu cách thì không được hủy lịch.
- Lý do có ít hơn 5 ký tự thật thì không được hủy lịch.
- Lý do có đúng 5 ký tự thật thì được chấp nhận.
- Lý do có đúng 200 ký tự thì được chấp nhận.
- Lý do có hơn 200 ký tự thì không được hủy lịch.
- Khi nhập lý do không hợp lệ, lịch phải được giữ nguyên và hiển thị thông báo lỗi rõ ràng.
- Khi bấm "Giữ lại", lịch và dữ liệu phải giữ nguyên.
- Khi kiểm tra độ dài, hệ thống loại bỏ khoảng trắng ở đầu và cuối lý do trước khi đếm ký tự.

## Tiêu chí nghiệm thu
1. Cho trước lịch "Họp nhóm tuần" đang đặt, khi nhập lý do hợp lệ có ít nhất 5 và không quá 200 ký tự rồi bấm "Chắc chắn hủy", thì lịch được hủy và lý do được lưu.
2. Cho trước lịch đang đặt, khi để trống lý do rồi bấm "Chắc chắn hủy", thì hệ thống báo lỗi và lịch vẫn còn nguyên.
3. Cho trước lịch đang đặt, khi nhập 5 dấu cách rồi bấm "Chắc chắn hủy", thì hệ thống báo lỗi và lịch vẫn còn nguyên.
4. Cho trước lịch đang đặt, khi nhập lý do có 4 ký tự thật rồi xác nhận hủy, thì hệ thống báo lỗi và lịch vẫn còn nguyên.
5. Cho trước lịch đang đặt, khi nhập lý do có đúng 5 ký tự thật rồi xác nhận hủy, thì hệ thống chấp nhận.
6. Cho trước lịch đang đặt, khi nhập lý do có đúng 200 ký tự rồi xác nhận hủy, thì hệ thống chấp nhận.
7. Cho trước lịch đang đặt, khi nhập lý do có 201 ký tự rồi xác nhận hủy, thì hệ thống báo lỗi và lịch vẫn còn nguyên.
8. Cho trước lịch đang đặt, khi nhập lý do không hợp lệ rồi xác nhận hủy, thì hệ thống hiển thị rõ nguyên nhân và không thay đổi dữ liệu lịch.
9. Cho trước lịch đang đặt, khi bấm "Giữ lại", thì hộp thoại đóng và lịch vẫn còn nguyên, không có dữ liệu nào thay đổi.
