# Yêu cầu đổi: nhận giặt gấp

**Người yêu cầu:** cô Ba, chủ tiệm.

Nhiều khách cần lấy trong ngày. Cô muốn:

1. Lúc nhập phiếu có ô đánh dấu **Giặt gấp**.
2. Phiếu gấp tính thêm **30%**, cộng **sau khi** đã giảm giá (nếu được giảm).
3. Phiếu gấp hẹn trả **trong ngày**. Phiếu thường vẫn hẹn trả sau 2 ngày.
4. Danh sách phiếu hiện chữ **GẤP** để thợ làm trước.
5. Số tạm tính trên màn hình phải **bằng** số lưu vào phiếu.
6. Phiếu đã ghi trước đây **giữ nguyên giá**, không coi là gấp. Dữ liệu cũ không được mất.

Cho người làm kỹ thuật: `POST /api/orders` nhận thêm trường `express` (`true` hoặc `false`, bỏ trống là `false`). Phiếu trả về từ API có trường `express`.

Ví dụ: 3 kg giặt sấy gấp = 78.000. 5 kg giặt sấy gấp = 117.000.
