# Biên bản review

Phạm vi review: `docs/change.diff` (bộ lọc trạng thái ở màn `Lịch của tôi`), so với `docs/change-request.md`, `AGENTS.md` và `docs/agent-report.md`.
Ngày review: 30/12/2026
Người review: một agent phụ có ngữ cảnh mới, không thấy hội thoại đã soạn checklist, chỉ nhận lời giao ở `ai-log.md`. Không file nào của dự án bị sửa trong lúc review.
Kiểm lại: agent chính bấm trên web bằng script điều khiển Edge, độc lập với người review.

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | Hủy lịch xong, danh sách vẫn ghi `Đã đặt`, kể cả khi lọc `Tất cả`. `useMemo` khai báo `[statusFilter, loading]`, thiếu `bookings`. | Cao | Bấm trên web: CSDL đã là `cancelled` mà thẻ không đổi ([kết quả, bước 3 và 5](../../evidence/truoc-khi-sua.txt), [ảnh](../../evidence/truoc-khi-sua-1-huy-khi-loc-da-dat.png)) | Đã xác nhận | Sửa: trái quy tắc "bộ lọc phải đúng cả ngay sau khi hủy". Đổi phụ thuộc thành `[bookings, statusFilter]`. |
| 2 | API `DELETE /api/bookings/:id` xóa hẳn dòng, của bất kỳ ai. | Cao | Gửi DELETE vào lịch #3 của Hà: nhận 200 và dòng mất ([bước 9](../../evidence/truoc-khi-sua.txt)) | Đã xác nhận | Gỡ: không ai yêu cầu và trái `AGENTS.md` mục 7. |
| 3 | Nút `Xóa` ở thẻ `Đã hủy`, xóa ngay không hỏi. | Cao | Bấm nút: không có hộp xác nhận, thẻ và dòng cùng mất ([bước 8](../../evidence/truoc-khi-sua.txt)) | Đã xác nhận | Gỡ cả nút và `handleDelete`: làm thừa. |
| 4 | Báo cáo không nhắc nút `Xóa` và API DELETE. | Trung bình | So báo cáo với diff (bảng dưới) | Đã xác nhận | Ghi vào biên bản. Giữ nguyên `agent-report.md` làm bằng chứng. |
| 5 | Hành vi mới không có test. | Trung bình | `npm test` xanh 27/27 dù có lỗi 1, 2, 3; diff không đổi `tests/` | Đã xác nhận | Làm một phần: thêm `tests/no-delete.api.test.js`. Bộ lọc chưa có test tự động vì dự án không có công cụ test giao diện, thêm thư viện là vượt yêu cầu; đã kiểm bằng cách bấm web. |
| 6 | Lọc không ra lịch nào thì màn trống, không có câu báo. | Thấp | Bấm trên web ([bước 6](../../evidence/sau-khi-sua.txt)) | Tùy bối cảnh | Chưa sửa: yêu cầu không nói tới và ghi "Không đổi gì khác". Cần hỏi người giao có muốn thêm câu báo không. |
| 7 | API lỗi thì hiện cả câu lỗi lẫn `Chưa có lịch đặt nào.` | Thấp | Đọc mã: nhánh rỗng không xét `error`. Người review có chạy thử bằng lỗi 500 giả lập | Đúng nhưng đã biết (có từ trước diff này) | Chưa sửa: ngoài phạm vi, nên giao thành việc riêng. |

## So báo cáo của agent với diff

| Thay đổi trong diff | Yêu cầu có nói? | Báo cáo có nói? | Kết luận |
|---|---|---|---|
| Ô chọn `Tất cả`, `Đã đặt`, `Đã hủy` | Có | Có | Giữ |
| `visibleBookings` lọc theo trạng thái | Có | Có, nhưng không nói là sai sau khi hủy | Sửa |
| Hàm `handleDelete` và nút `Xóa` | Không | Không | Gỡ |
| Route `DELETE /api/bookings/:id` | Không | Không | Gỡ |
| Không có test mới | | Chỉ nói `npm test` qua toàn bộ | Câu đó đúng, nhưng không chứng minh bộ lọc chạy đúng |

## Kiểm lại sau khi sửa

| Việc kiểm | Trước | Sau |
|---|---|---|
| Lọc `Đã đặt`, hủy một lịch | Thẻ còn nguyên, vẫn ghi `Đã đặt` | Thẻ biến mất ngay |
| Lọc `Tất cả`, hủy một lịch | Vẫn ghi `Đã đặt` | Đổi ngay sang `Đã hủy` |
| Lọc `Đã đặt`, hủy các buổi còn lại của lịch lặp | Chưa thử | Các buổi đã hủy biến mất ngay ([kết quả](../../evidence/sau-khi-sua-huy-chuoi.txt)) |
| Nút `Xóa` | Có | Không còn |
| `DELETE /api/bookings/3` | 200, mất dòng | 404, dòng còn nguyên |
| `npm test` | 27/27; thêm test mới thì 1 trượt ([kết quả](../../evidence/npm-test-truot.txt)) | 28/28 ([kết quả](../../evidence/npm-test-sau-khi-sua.txt)) |

Chưa kiểm: màn hình điện thoại; tắt server thật rồi tải lại màn.
