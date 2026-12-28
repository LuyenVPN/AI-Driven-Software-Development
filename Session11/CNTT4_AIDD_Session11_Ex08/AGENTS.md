# AGENTS.md

Các quyết định sản phẩm và giao diện cần tuân thủ (kiểm tra được trên web):

1. **Điều hướng 3 màn hình:** Thanh điều hướng trên cùng hiển thị tên ứng dụng `Đặt phòng họp` bên trái và 3 mục: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
2. **Màu chủ đạo `#b3121b`:** Tên ứng dụng ở thanh trên cùng, mục điều hướng đang chọn (chữ và gạch chân), cùng các nút chính (`Đặt phòng`, `Đặt phòng này`) dùng màu `#b3121b`.
3. **Định dạng ngày hiển thị `DD/MM/YYYY`:** Mọi ngày hiển thị cho người dùng trên giao diện (bộ lọc ngày, thẻ phòng, thẻ lịch) viết dạng `ngày/tháng/năm` (ví dụ `14/12/2026`), trong khi dữ liệu gửi/nhận API vẫn giữ `YYYY-MM-DD`.
4. **Danh sách trình bày bằng thẻ:** Mọi danh sách (phòng họp, lịch của tôi) hiển thị bằng thẻ (card) xem được trên màn hình điện thoại, không dùng `<table>`.
5. **Màn hình `Phòng họp`:** Có bộ lọc ngày; mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: <N> người`, các khung giờ `HH:MM–HH:MM đã đặt` trong ngày được chọn hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` chuyển sang màn `Đặt phòng` với phòng (và ngày) đã chọn sẵn.
6. **Màn hình `Lịch của tôi` không đăng nhập:** Không có màn đăng nhập; `Lịch của tôi` hiển thị các lịch của `Nam` gồm tiêu đề, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, và nhãn trạng thái `Đã đặt` hoặc `Đã hủy`.
7. **Hủy lịch bằng đổi trạng thái:** Hủy lịch chỉ đổi trạng thái thành `Đã hủy` (không xóa dòng, tải lại trang vẫn còn thẻ `Đã hủy`); nút `Hủy lịch` chỉ hiện ở thẻ `Đã đặt`, và khung giờ của lịch `Đã hủy` được mở lại để đặt mới.
8. **Xác nhận trước khi hủy:** Bấm `Hủy lịch` phải hiện bước hỏi xác nhận bằng tiếng Việt trước khi thực hiện hủy; nếu người dùng hủy bỏ thao tác thì lịch vẫn giữ trạng thái `Đã đặt`.
9. **Không quản lý phòng họp:** Ứng dụng chỉ hiển thị danh sách phòng có sẵn, không có chức năng thêm, sửa hoặc xóa phòng.
10. **Không chép dữ liệu giả từ mockup:** Dữ liệu hiển thị lấy từ API/CSDL thật, không chép dữ liệu mẫu chỉ có trong ảnh thiết kế (như `Ôn tập sprint`) vào ứng dụng.
