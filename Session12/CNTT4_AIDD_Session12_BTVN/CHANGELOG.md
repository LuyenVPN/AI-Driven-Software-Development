# Changelog

Tất cả các thay đổi đáng chú ý của ứng dụng **Đặt phòng họp** được ghi nhận tại đây.

## [0.2.0] - 2026-12-29

### Thêm mới (Added)
- Bổ sung quy tắc từ chối khi hủy lịch (`server/cancel-rules.js`):
  - **Không hủy lịch đã hủy:** Trả `409 Conflict` (`Lịch này đã được hủy trước đó`) cho cả `scope: "single"` và `scope: "following"`.
  - **Không hủy lịch đã bắt đầu:** Trả `409 Conflict` (`Không thể hủy lịch đã bắt đầu`) khi thời điểm bắt đầu của lịch nhỏ hơn hoặc bằng thời điểm hiện tại (`startTime <= now`), giữ nguyên trạng thái `Đã đặt` trong CSDL.
- Bổ sung bộ kiểm thử tự động `tests/cancel-rules.test.js` (6 test mới, tổng 14/14 test qua).
- Bổ sung tài liệu triển khai `docs/deploy.md`, kế hoạch TDD `docs/plans/cancel-booking-rules.md`, nhật ký giao việc `docs/delegation-log.md` và bằng chứng kiểm thử trong `docs/evidence/`.

### Thay đổi (Changed)
- Cập nhật `src/MyBookingsView.jsx` để đóng hộp thoại xác nhận và hiển thị rõ thông báo lỗi tiếng Việt từ API khi yêu cầu hủy lịch bị từ chối (`409`), đồng thời đồng bộ lại danh sách lịch.

### Tương thích dữ liệu
- Giữ nguyên cấu trúc CSDL SQLite (`server/data.db`) của bản `0.1`; toàn bộ dữ liệu phòng và lịch đặt từ bản `0.1` vẫn còn nguyên vẹn và sử dụng được.

## [0.1.0] - 2026-12-29

### Khởi tạo
- Khởi tạo ứng dụng **Đặt phòng họp** từ `starter-booking-app` với 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), đặt lịch đơn/lặp hằng tuần, hủy lịch đổi trạng thái và bộ 8 test cơ bản (`tests/booking-basics.test.js`).
