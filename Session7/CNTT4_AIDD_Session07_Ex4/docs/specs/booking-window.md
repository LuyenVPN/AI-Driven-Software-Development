# Spec: Giới hạn đặt phòng trước

## Vấn đề

Người dùng có thể đặt phòng trước quá lâu rồi không sử dụng, gây khó khăn cho việc quản lý phòng.

## Phạm vi

- Chỉ cho phép đặt phòng từ hôm nay đến tối đa 14 ngày kể từ hôm nay.
- Ngày thứ 14 được tính là ngày hợp lệ.
- Không giới hạn số lượng đặt phòng theo từng người.
- Không hỗ trợ duyệt ngoại lệ.
- Không xây dựng màn quản trị để thay đổi số ngày giới hạn.

## Hành vi

1. Khi đặt phòng:
    - Ngày hôm nay: được phép đặt.
    - Ngày trong vòng 14 ngày tới, bao gồm ngày thứ 14: được phép đặt.
    - Ngày trước hôm nay: bị từ chối.
    - Ngày sau ngày thứ 14: bị từ chối.

2. Việc kiểm tra giới hạn phải được thực hiện ở máy chủ. Không được chỉ dựa vào kiểm tra trên giao diện.

3. Khi từ chối đặt phòng vì vượt giới hạn, hệ thống phải thông báo rõ ngày xa nhất còn được phép đặt.

4. Lịch đã đặt trước đó được giữ nguyên, kể cả khi ngày đặt vượt quá giới hạn 14 ngày hiện tại.

5. Khi chỉnh sửa lịch:
    - Chỉ thay đổi giờ, giữ nguyên ngày: không cần kiểm tra lại giới hạn.
    - Thay đổi ngày: phải kiểm tra giới hạn 14 ngày như một yêu cầu đặt phòng mới.

## Trường hợp biên

- Ngày thứ 14 kể từ hôm nay được tính là ngày hợp lệ.
- Hôm nay vẫn là ngày hợp lệ.
- Ngày trước hôm nay không hợp lệ.
- Lịch cũ vượt quá giới hạn không bị hủy hoặc thay đổi.
- Thay đổi giờ nhưng không thay đổi ngày không bị ảnh hưởng bởi giới hạn đặt trước.

## Tiêu chí nghiệm thu

1. Đặt phòng vào hôm nay thành công.
2. Đặt phòng vào ngày thứ 14 thành công.
3. Đặt phòng vào ngày thứ 15 bị từ chối.
4. Đặt phòng vào ngày đã qua bị từ chối.
5. Máy chủ từ chối yêu cầu không hợp lệ ngay cả khi bỏ qua kiểm tra trên giao diện.
6. Thông báo lỗi khi vượt giới hạn phải ghi rõ ngày xa nhất còn được đặt.
7. Lịch đã đặt trước đó vượt quá giới hạn vẫn được giữ nguyên.
8. Chỉnh sửa giờ mà không đổi ngày thành công.
9. Chỉnh sửa ngày phải tuân thủ giới hạn 14 ngày.