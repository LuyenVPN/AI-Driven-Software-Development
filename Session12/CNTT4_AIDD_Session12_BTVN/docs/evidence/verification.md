# Bảng kiểm bản 0.2 (lưu thành `docs/evidence/verification.md`)

- **Link chạy:** _(Chưa deploy cloud trong phiên tự động — chạy cục bộ bằng `npm start` tại `http://localhost:5191` hoặc deploy theo `docs/deploy.md`)_
- **Repo GitHub:** `https://github.com/LuyenVPN/AI-Driven-Software-Development` (`Session12/CNTT4_AIDD_Session12_BTVN`, tag `v0.2`)

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| Task 1: Không hủy lịch đã hủy (`red-1.txt` → `green-1.txt`) | 2 test trượt (`200 !== 409`, do API chưa kiểm tra trạng thái `cancelled`):<br>1. `từ chối hủy lịch đã hủy trước đó (scope single)`<br>2. `từ chối hủy các buổi còn lại khi lịch đang chọn đã hủy (scope following)` | 10/10 pass (`docs/evidence/green-1.txt`) | Có (`git diff tests/` trống hoàn toàn) |
| Task 2: Không hủy lịch đã bắt đầu (`red-2.txt` → `green-2.txt`) | 3 test trượt (`200 !== 409`, do API chưa kiểm tra `startTime <= now`):<br>1. `từ chối hủy lịch trong quá khứ (đã bắt đầu)`<br>2. `từ chối hủy lịch đúng thời điểm bắt đầu (biên start === now)`<br>3. `từ chối hủy các buổi còn lại khi buổi đang chọn đã bắt đầu (scope following)`<br>_(Ghi chú: test biên `cho phép hủy lịch chưa bắt đầu` xanh sẵn ở bước đỏ để chống hồi quy)_ | 14/14 pass (`docs/evidence/green-2.txt`) | Có (`git diff tests/` trống hoàn toàn) |

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Tạm bỏ nhánh `if (hasBookingStarted(booking, now))` trong `server/cancel-rules.js` (`docs/evidence/mutation-check.txt`) | 3 test trượt với `200 !== 409`:<br>- `từ chối hủy lịch trong quá khứ (đã bắt đầu)`<br>- `từ chối hủy lịch đúng thời điểm bắt đầu (biên start === now)`<br>- `từ chối hủy các buổi còn lại khi buổi đang chọn đã bắt đầu (scope following)` | Có (`git restore server/cancel-rules.js`, chạy lại `npm test` qua 14/14) |

## Thử trên trình duyệt

> Ghi chú: Chạy `npm start` và mở `http://localhost:5191` để tự bấm kiểm từng tiêu chí và đánh dấu xác nhận sau khi deploy lên mạng.

| Tiêu chí | Ở máy (`http://localhost:5191`) | Trên mạng |
|---|---|---|
| AC1 — Hủy lịch tương lai (`10/06/2099`, `09:00–10:00`) đổi sang `Đã hủy`, tải lại vẫn còn, khung giờ trống lại ở `Phòng họp` | [ ] Chờ tự bấm xác nhận trên trình duyệt | [ ] Chờ deploy |
| AC2 — Từ chối hủy lịch đã hủy (`409` — `Lịch này đã được hủy trước đó`), không đổi dữ liệu | [ ] Chờ tự bấm xác nhận trên trình duyệt | [ ] Chờ deploy |
| AC3 — Từ chối hủy lịch đã bắt đầu (bấm `Hủy lịch` → `Xác nhận hủy` trên lịch `14/12/2026`), hiện lỗi đỏ `Không thể hủy lịch đã bắt đầu`, thẻ vẫn `Đã đặt` | [ ] Chờ tự bấm xác nhận trên trình duyệt | [ ] Chờ deploy |
| AC4 — Hủy `Hủy các buổi còn lại` trên chuỗi lặp: từ chối nếu buổi chọn đã bắt đầu; hủy đúng các buổi `>= ngày chọn` nếu ở tương lai | [ ] Chờ tự bấm xác nhận trên trình duyệt | [ ] Chờ deploy |
| AC5 — Dữ liệu bản 0.1 (`Họp nhóm tuần` 14/12/2026, `Demo cho khách` 15/12/2026) vẫn còn và hiển thị đúng `DD/MM/YYYY` | [ ] Chờ tự bấm xác nhận trên trình duyệt | [ ] Chờ deploy |

## Dữ liệu từ bản 0.1

- Bản `0.2` không thay đổi cấu trúc bảng `rooms` và `bookings` trong `server/db.js`, không chạy migration xóa bảng hay thay đổi kiểu cột.
- Toàn bộ lịch đã tạo ở bản `0.1` (bao gồm dữ liệu seed `2026-12-14`, `2026-12-15` trong `server/data.db`) tiếp tục đọc và hiển thị bình thường ở bản `0.2`.

## Cách quay lại bản 0.1

```bash
git checkout v0.1
npm ci
npm run build
npm start
```

Do không có thay đổi phá vỡ schema trong `server/data.db`, việc quay lại tag `v0.1` hoạt động an toàn trên cùng tập dữ liệu.
