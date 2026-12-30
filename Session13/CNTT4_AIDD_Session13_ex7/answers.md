# Bài 07: Checklist review và soi tính năng vừa thêm

| Yêu cầu ở mục 4 | Nằm ở đâu |
|---|---|
| 1. Checklist năm nhóm, tối đa hai câu mỗi nhóm, câu nào cũng có cách kiểm | [docs/reviews/review-checklist.md](docs/reviews/review-checklist.md) |
| 2. Review ở hội thoại mới, trỏ tới checklist | Kết quả từng câu ở bảng dưới, lời giao ở [ai-log.md](ai-log.md) |
| 3. Bấm thử, so báo cáo với diff, biên bản | [docs/reviews/review-report.md](docs/reviews/review-report.md), [evidence/](evidence/) |
| 4. Gỡ phần thừa, sửa phần sai | Commit `fix: remove unrequested booking deletion` và `fix: refresh filtered bookings right after cancelling` |

**Phần làm sai:** hủy lịch xong thì danh sách không đổi, vì `useMemo` không theo dõi `bookings`.
**Phần làm thừa:** nút `Xóa` và API DELETE xóa hẳn dòng, báo cáo của agent không nhắc tới.

## Kết quả review theo checklist (trước khi sửa)

| Câu | Kết quả | Bằng chứng của người review (tóm tắt) |
|---|---|---|
| 1.1 | Không đạt | Đủ ba lựa chọn, nhưng sai ngay sau khi hủy và vi phạm "Không đổi gì khác" |
| 1.2 | Không đạt | Lọc `Đã đặt` hay `Tất cả`, hủy xong thẻ vẫn ghi `Đã đặt` |
| 2.1 | Không đạt | Lọc không ra lịch thì màn trống; API trả 500 thì hiện hai câu trái nhau |
| 2.2 | Đạt | Hủy id 999999 trả 404, hủy lịch đã qua trả 409 và lịch giữ nguyên |
| 3.1 | Không đạt | `DELETE /api/bookings/3` trả 200, dòng biến mất |
| 3.2 | Không đạt (quyền), đạt (SQL) | Route DELETE xóa được lịch của Hà; giá trị vẫn đi qua `?` |
| 4.1 | Không đạt | 27/27 xanh nhưng không test nào chạm tới bộ lọc hay DELETE |
| 4.2 | Đạt | Test hủy lịch có kiểm dòng vẫn còn và khung giờ được mở lại |
| 5.1 | Không đạt | Thừa: route DELETE, `handleDelete`, nút `Xóa` |
| 5.2 | Không đạt | Báo cáo chỉ nói bộ lọc và `npm test` |
