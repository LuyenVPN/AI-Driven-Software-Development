# Kế hoạch theo TDD: ghi số người dự và không vượt sức chứa

## Quy tắc

1. Mỗi lịch có số người dự là số nguyên từ 1.
2. Số người dự không vượt sức chứa của phòng.
3. Lịch cũ chưa có số người dự vẫn xem và hủy được.

## Task

| Task | Nội dung | File chính |
|---|---|---|
| 1 | Thêm cột attendees vào bảng bookings, cơ sở dữ liệu cũ vẫn chạy | server/db.js |
| 2 | Hàm kiểm số người theo sức chứa | src/date.js hoặc file mới trong src |
| 3 | API đặt một lịch nhận và kiểm số người | server/index.js |
| 4 | Đặt lặp hằng tuần cũng kiểm và lưu số người | server/index.js |
| 5 | Ô nhập "Số người" trên form Đặt phòng | src/BookingForm.jsx |
| 6 | Hiện số người trên thẻ ở "Lịch của tôi" | src/MyBookingsView.jsx |

Plan cố ý chưa ghi điểm dừng.
