# Bài 08: Hai nhóm cùng đến một phòng

## 1. Tái hiện theo lời kể

Làm trên web với CSDL mới, trước khi sửa. Form đặt phòng luôn gửi người đặt là `Nam` nên tên Minh, Hà được ghi ở phần nội dung lịch.

| Bước | Thao tác | Web trả lời |
|---|---|---|
| 1 | Đặt lịch lẻ "Lịch lẻ của Minh", Phòng Sen, 29/03/2027, 09:00–10:00 | `Đã đặt phòng` |
| 2 | Đặt lịch lặp "Lịch lặp của Hà", Phòng Sen, từ 22/03/2027, 09:00–10:00, 4 tuần | `Đã đặt 4 buổi hằng tuần`, không hỏi gì |

Kết quả: màn `Phòng họp` ngày 29/03 hiện hai dòng `09:00–10:00 đã đặt` ở Phòng Sen. `node scripts/find-overlaps.js` báo 1 cặp: lịch #4 và #6.

Bằng chứng: [truoc-khi-sua.txt](evidence/truoc-khi-sua.txt), [ảnh Phòng Sen](evidence/truoc-khi-sua-3-phong-sen-29-03.png), [find-overlaps](evidence/find-overlaps-truoc-khi-sua.txt).

## 2. Đổi thứ tự để thu hẹp chỗ nghi

| Lần thử (trước khi sửa) | Kết quả | Suy ra |
|---|---|---|
| Lịch lẻ 29/03 trước, lịch lặp từ 22/03 sau | Đặt được cả hai, bị chồng | Có lỗi ở một trong hai đường đặt |
| Lịch lặp từ 22/03 trước, lịch lẻ 29/03 sau | Lịch lẻ bị chặn: `Phòng đã có người đặt trong giờ này` | Đường đặt lịch lẻ và câu SQL tìm trùng đều đúng; chỗ nghi là đường đặt lịch lặp |
| Lịch lẻ 22/03 (đúng tuần đầu) trước, lịch lặp từ 22/03 sau | Bị chặn hết: `Tất cả các tuần được chọn đều đã có lịch đặt`, dù chỉ trùng một tuần | Lịch lặp có kiểm trùng, nhưng chỉ nhìn ngày của tuần đầu |

Bằng chứng: [doi-thu-tu.txt](evidence/doi-thu-tu.txt), [trung-tuan-dau-truoc-khi-sua.txt](evidence/trung-tuan-dau-truoc-khi-sua.txt).

## 3. Nguyên nhân và bản sửa

Trong `server/index.js`, vòng lặp đi qua từng tuần (`candidateDate`) nhưng câu kiểm trùng lại truyền `date`, tức ngày của tuần đầu. Mọi tuần vì vậy nhận chung kết quả của tuần đầu: tuần đầu trống thì đặt tất, tuần đầu bận thì chặn tất. Hộp thoại hỏi trên web đã có sẵn nhưng không bao giờ được gọi tới.

```diff
-      if (clashStmt.get(roomId, date, endTime, startTime)) {
+      if (clashStmt.get(roomId, candidateDate, endTime, startTime)) {
```

`npm test` trước đó vẫn xanh (27/27) vì test lịch lặp chỉ đặt vào các tuần trống, không có ca trùng một phần.

| Commit | Nội dung | `npm test` |
|---|---|---|
| `5f8bc4d` | `tests/weekly-conflict.api.test.js`: trùng tuần sau và trùng tuần đầu | 27 qua, 2 trượt ([kết quả](evidence/npm-test-truot.txt)) |
| `a3ac3d0` | Sửa một dòng ở `server/index.js` | 29 qua, 0 trượt ([kết quả](evidence/npm-test-sau-khi-sua.txt)) |

Kiểm lại trên web với CSDL mới ([sau-khi-sua.txt](evidence/sau-khi-sua.txt)):

- Bước 2 giờ hiện hộp thoại `Trùng lịch một số tuần`, nêu đúng 29/03/2027 và 3 tuần còn trống ([ảnh](evidence/sau-khi-sua-2-lich-lap.png)).
- Bấm `Hủy thao tác`: không có lịch nào được thêm.
- Bấm `Đặt các tuần còn trống`: đặt 3 buổi 22/03, 05/04, 12/04. `find-overlaps.js` báo 0 cặp.
- Trùng đúng tuần đầu: web hỏi và nêu 22/03/2027, không chặn hết nữa.

## 4. Rà dữ liệu cũ và lời nhắn cho lễ tân

Chạy lại `find-overlaps.js` trên CSDL đã có cặp trùng, sau bản sửa: **vẫn còn 1 cặp** (#4 và #6, Phòng Sen, 29/03/2027). Bản sửa chỉ ngăn cặp trùng mới, không đụng vào lịch đã đặt ([kết quả](evidence/find-overlaps-sau-khi-sua.txt)).

> Chào chị,
>
> Web đã được sửa: từ nay đặt lịch lặp mà trùng tuần nào, web sẽ nêu ngày trùng và hỏi trước khi đặt các tuần còn lại.
>
> Bản sửa không tự gỡ các lịch đã lỡ trùng. Phòng Sen ngày 29/03/2027 lúc 09:00–10:00 vẫn đang có cả lịch của anh Minh và một buổi trong lịch lặp của chị Hà.
>
> Anh Minh đặt trước, nên em đề nghị giữ lịch của anh Minh và hỏi chị Hà đổi riêng buổi 29/03 sang phòng hoặc giờ khác. Chị Hà đồng ý thì đặt chỗ mới trước, rồi mới hủy đúng buổi 29/03; các tuần khác của chị Hà giữ nguyên. Nếu hai bên thỏa thuận khác thì làm theo hai bên. Chưa hỏi được thì khoan hủy lịch nào.
>
> Có thể còn cặp trùng khác từ trước bản sửa, nên kỹ thuật cần chạy `find-overlaps.js` trên dữ liệu thật và gửi chị danh sách để hỏi từng nhóm.

Ghi chú cho kỹ thuật:

- Màn `Lịch của tôi` chỉ hiện lịch của `Nam`, nên lễ tân chưa tự hủy buổi của chị Hà trên web được. Sau khi chị Hà đồng ý, gửi `PATCH /api/bookings/<id>/cancel` với `{"scope":"single"}`. Lệnh này chỉ đổi trạng thái, không xóa dòng.
- Đã thử trên **bản sao** CSDL: hủy riêng #6 thì còn 0 cặp trùng, các buổi khác giữ nguyên ([kết quả](evidence/thu-xu-ly-cap-trung.txt)). CSDL gốc không bị đổi.
- CSDL dùng ở đây là dữ liệu tái hiện, không phải dữ liệu thật của lễ tân.
