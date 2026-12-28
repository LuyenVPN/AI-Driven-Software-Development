# Nhật ký giao việc – Ex08: Reschedule booking

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Không còn lưu nguyên văn lời giao ban đầu trong nhật ký. Nội dung công việc là thực hiện Task 1 và Task 2 của chức năng reschedule theo đặc tả và kế hoạch đã có. | Agent triển khai hàm kiểm tra ngày/giờ trong `src/date.js`, tái sử dụng hàm trong `server/index.js`, bổ sung API `PATCH /api/bookings/:id/reschedule` và các test tương ứng. | Kiểm tra code, chạy test, tự gọi API bằng PowerShell và kiểm tra dữ liệu booking trước/sau khi gọi API. Chỉ xác nhận Task 1 và Task 2; không làm Task 3 và Task 4. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | Không ghi nhận | Chưa có số liệu | Không ghi nhận | `d34ed92` |
| Đỏ (nếu bài có) | Không ghi nhận quá trình chạy test đỏ trước khi triển khai | Chưa có số liệu | Không ghi nhận | — |
| Xanh – Task 1 và Task 2 | `npm test` | 20 tests, 20 passed, 0 failed | Không có lỗi | `61a120c` |
| Xanh – riêng API reschedule | `node --test tests/reschedule.test.js` | 6 tests, 6 passed, 0 failed | Không có lỗi | `61a120c` |

Các commit chính:
- `ac5c5b2`: feat: add booking reschedule date validation
- `61a120c`: feat: add booking reschedule API validation
- `0f00d1f`: docs: add Ex08 stopping point report

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Chưa thực hiện thao tác cố ý sửa code để làm test thất bại. | Chưa có kết quả | Không tự kết luận test phát hiện lỗi khi chưa thực hiện thử nghiệm này. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:** Chưa ghi nhận lỗi triển khai cụ thể sau khi kiểm tra. Task 3 và Task 4 chưa được thực hiện vì nằm ngoài phạm vi công việc được yêu cầu.
- **Phát hiện bằng cách nào:** Đọc lại code, kiểm tra các test, chạy `npm test`, chạy riêng test API reschedule và tự gọi API.
- **Đã xử lý và kiểm lại ra sao:** Chạy lại toàn bộ test, kết quả 20/20 passed. Tự tạo booking ID 4 với ngày `2099-03-02`, giờ `09:00–10:00`, sau đó gửi yêu cầu đổi giờ hợp lệ. API trả HTTP 501 đúng yêu cầu của điểm dừng Task 2. Gọi GET lại và xác nhận giờ vẫn là `09:00–10:00`, dữ liệu không bị thay đổi.

## 5. Giải thích bằng lời của mình

**Test nào canh quy tắc, nó gửi gì và mong gì?**

- Test trong `tests/date.test.js` kiểm tra quy tắc ngày và giờ của booking. Hàm `isBookingNotStarted` xác định booking chưa bắt đầu hay đã bắt đầu. Hàm `isValidTimeRange` kiểm tra giờ kết thúc phải sau giờ bắt đầu.
- Test trong `tests/reschedule.test.js` kiểm tra API reschedule: booking không tồn tại phải trả 404; giờ không hợp lệ phải trả 400; booking đã hủy hoặc đã bắt đầu phải trả 409; yêu cầu hợp lệ ở điểm dừng Task 2 phải trả 501.
- Khi tự kiểm tra API, mình gửi một yêu cầu đổi giờ hợp lệ cho booking ID 4 và mong nhận HTTP 501 vì chức năng lưu giờ mới chưa thuộc Task 2. Sau đó GET lại để xác nhận dữ liệu cũ không thay đổi.

**Bộ test còn chưa canh điều gì?**

- Chưa kiểm tra việc đổi giờ có bị trùng với booking khác trong cùng phòng và cùng ngày hay không.
- Chưa kiểm tra việc lưu giờ mới vào dữ liệu booking.
- Chưa kiểm tra giao diện người dùng để đổi giờ.

Đây là các nội dung thuộc Task 3 và Task 4, chưa nằm trong phạm vi triển khai của bài ở điểm dừng hiện tại.