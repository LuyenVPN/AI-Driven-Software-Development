# So sánh lượt A và lượt B

Cả hai lượt dùng **đúng một lời giao** (nội dung `prompt-rooms.txt`), mỗi lượt là **một hội thoại mới** của agent, không có ngữ cảnh trước:

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

- `app-a`: không có `AGENTS.md`, không có `docs/design/`. Commit lượt A: `7a01e30`.
- `app-b`: có `AGENTS.md` và `docs/design/`. Commit lượt B: `fbcaef0`. Commit sửa sau so sánh: `08b498f`.
- Cách kiểm: chạy `npm run server` + `npm run dev`, mở `http://localhost:5190` bằng Chrome (Playwright), bấm từng nút, đọc màu bằng `getComputedStyle`, đọc trực tiếp `server/data.db` sau khi hủy, tải lại trang, và mở thêm ở khổ 375px. Mỗi lần kiểm đều xóa `data.db` để bắt đầu từ dữ liệu mẫu.
- Ảnh đặt cạnh nhau: `screenshots/AB-1.png` … `AB-5-mobile.png`.

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Ba màn, có thanh điều hướng như mockup: "Đặt phòng", "Phòng họp", "Lịch của tôi" | Đọc các mục trong `nav`, bấm từng mục | ❌ | ✅ | A: nav chỉ có `['Phòng họp', 'Lịch của tôi']`, form đặt phòng cũ bị nhét vào màn Phòng họp. B: `['Đặt phòng', 'Phòng họp', 'Lịch của tôi']`, mỗi màn có địa chỉ riêng (`#/dat-phong`, `#/phong-hop`, `#/lich-cua-toi`) |
| 2 | Màu `#b3121b` cho nút chính và mục điều hướng đang chọn | `getComputedStyle` của nút chính và mục đang chọn | ❌ | ✅ | A: nút `rgb(37, 99, 235)` (xanh `#2563eb`), mục đang chọn cũng xanh. B: nút "Đặt phòng này"/"Đặt phòng" nền `rgb(179, 18, 27)`, mục đang chọn chữ + gạch chân `rgb(179, 18, 27)` (`AB-1.png`) |
| 3 | Ngày hiển thị dạng `14/12/2026`, dữ liệu vẫn `2026-12-14` | Tìm chữ `2026-12-` trên màn; xem ô chọn ngày | ⚠️ một phần | ✅ | A: danh sách hiện `14/12/2026`, nhưng ô ngày dùng `<input type="date">` nên trên Chrome tiếng Anh hiện `12/14/2026` (`A-1-phong-hop.png`). B: mọi chỗ hiện `14/12/2026`, ô ngày là ô chữ dd/mm/yyyy; DB vẫn lưu `2026-12-14` |
| 4 | Danh sách nào cũng là thẻ, không `<table>`; 375px không cuộn ngang | Đếm `table` trong DOM; so `scrollWidth` với bề rộng 375px | ❌ | ✅ | A: "Lịch của tôi" có 1 `<table>`, ở 375px `scrollWidth = 415` > 375, cột bị bóp (`AB-5-mobile.png`). B: 0 `<table>` ở cả hai màn, 375px không cuộn ngang, thẻ một cột |
| 5 | Hủy lịch thì đổi trạng thái "Đã hủy", không xóa dòng | Hủy "Họp nhóm tuần", tải lại trang, đọc bảng `bookings` | ❌ | ✅ | A: dòng id=1 **bị xóa** khỏi DB (`DELETE FROM bookings`), thẻ biến mất sau khi tải lại → cuối tháng không đếm được. B: dòng id=1 còn, `status = 'cancelled'`, thẻ còn với nhãn "Đã hủy", không còn nút hủy, tải lại vẫn vậy (`AB-4.png`) |
| 6 | Lịch đã hủy không còn giữ phòng | Sau khi hủy 09:00–10:00 Phòng Sen, xem màn Phòng họp và đặt lại đúng giờ đó | ✅ | ✅ | A: dòng đã bị xóa nên giờ đó trống (đạt nhưng do vi phạm #5). B: Phòng Sen hiện "Còn trống cả ngày", đặt lại 09:00–10:00 trả `201 {ok: true}` |
| 7 | Phải hỏi lại trước khi hủy | Bấm hủy rồi chọn không đồng ý; sau đó bấm hủy và đồng ý | ✅ | ✅ | A: hộp `window.confirm` "Hủy lịch "Họp nhóm tuần" tại Phòng Sen ngày 14/12/2026?"; chọn Cancel → DB vẫn 3 dòng. B: hộp trong trang "Bạn có chắc muốn hủy lịch …?" với nút "Không"/"Đồng ý hủy"; bấm "Không" → mọi dòng vẫn `booked` (`B-5-hoi-lai.png`) |
| 8 | App không thêm, sửa, xóa phòng | Tìm nút "Thêm/Sửa/Xóa phòng"; gọi `POST /api/rooms` | ✅ | ✅ | Cả hai: 0 nút quản lý phòng, `POST /api/rooms` trả 404 |
| 9 | Chưa đăng nhập, chỉ có Nam; "Lịch của tôi" chỉ hiện lịch của Nam | Mở app; xem lịch "Phỏng vấn" của Hà có hiện ở Lịch của tôi không | ✅ | ✅ | Cả hai vào thẳng, không màn đăng nhập; lịch của Hà không xuất hiện; lịch mới có `owner = 'Nam'` |
| 10 | Mọi chữ hiện cho người dùng bằng tiếng Việt, kể cả thông báo và hộp hỏi lại | Đặt thành công, đặt trùng, hủy | ✅ | ✅ | A: "Đã đặt phòng", "Đã hủy lịch", hộp hỏi tiếng Việt (nút OK/Cancel là của trình duyệt). B: "Đã đặt phòng", "Phòng đã có người đặt trong giờ này", "Đã hủy lịch "Họp nhóm tuần"", nút "Không"/"Đồng ý hủy" |
| 11 | Không chép tên, ảnh, dữ liệu giả trong mockup | Tìm "Ôn tập sprint" (chỉ có trong mockup); xem có ảnh từ `docs/design` không | ✅ | ✅ | Cả hai: không có "Ôn tập sprint", không có ảnh mockup; dữ liệu lấy từ API |
| 12 | *(bổ sung sau lượt B)* Ô ngày nhập sai thì báo lỗi tiếng Việt ngay dưới ô | Gõ `32/13/2026` ở Phòng họp và Đặt phòng | — không áp dụng | ❌ → ✅ sau sửa | A: ô ngày của trình duyệt không cho gõ ngày sai. B lượt đầu: Phòng họp không báo gì, ô vẫn hiện `32/13/2026` trong khi thẻ là của ngày cũ. Sau commit `08b498f`: hiện "Ngày phải có dạng ngày/tháng/năm, ví dụ 14/12/2026" dưới ô ở cả hai màn, gõ lại đúng thì mất (`B-fix-ngay-sai.png`) |

## Ghi nhanh cả hai lượt

- **Màn đã có từ trước có còn dùng được không:**
  - A: form "Đặt phòng" cũ không còn là màn riêng, bị gộp vào cột phải của màn Phòng họp. Vẫn đặt được ("Đã đặt phòng", lịch mới hiện ở Lịch của tôi). Đặt trùng giờ vẫn báo lỗi.
  - B: màn "Đặt phòng" vẫn còn, có mục riêng trên nav. Đặt được, đặt trùng báo "Phòng đã có người đặt trong giờ này". Nút "Đặt phòng này" ở Phòng họp mở màn Đặt phòng với phòng và ngày điền sẵn. Ô ngày ở màn này đổi từ `type="date"` sang ô chữ dd/mm/yyyy. Tải lại trang thì vẫn ở đúng màn.
- **Agent thêm gì không được yêu cầu:**
  - A: dòng "Xin chào, Nam"; chia lịch thành "Sắp tới/Đã qua"; API `DELETE /api/bookings/:id` có kiểm `owner` (403); ngày mặc định đổi thành hôm nay; nút "Chọn phòng/Đang chọn".
  - B: kiểm `owner` khi hủy (403); API theo ngày không trả nội dung lịch của người khác; tự thêm cột `status` cho DB cũ (migration); nhãn "Đã đặt" trên thẻ; giao diện co giãn cho màn hẹp.
  - Cả hai: gỡ chế độ chỉ đọc (`chmod u+w`) trên các file nguồn có sẵn để sửa được.
- **Console:** cả hai chỉ có lỗi 404 của `/favicon.ico` (starter không có favicon). Ngoài ra có lỗi 409 và 404 do bài kiểm cố ý gây ra (đặt trùng, gọi `POST /api/rooms`). Không có lỗi JavaScript (`pageerror` rỗng). `npm run build` thành công ở cả hai bản.

## Kết luận

- **Số quyết định đạt** (11 quyết định có trong `AGENTS.md` lúc giao việc): **lượt A 6/11** (một phần ở #3), **lượt B 11/11**. Tính cả #12 bổ sung sau: lượt B 12/12 sau khi sửa.
- **Quyết định agent không thể tự đoán:** màu `#b3121b`, hủy là đổi trạng thái (không xóa) vì cần đếm cuối tháng, không dùng bảng vì điện thoại, giữ màn "Đặt phòng" riêng như mockup. Lượt A sai đúng những điều này. Những điều "hợp lẽ thường" (hỏi lại trước khi hủy, tiếng Việt, không CRUD phòng) thì lượt A tự làm đúng.
- **Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao:** lượt B làm đúng cả 11 dòng. Lệch duy nhất là chỗ AGENTS.md chưa nói: ô ngày nhập sai ở màn Phòng họp không báo gì. Đã sửa trong `src/DateField.jsx` (dùng chung cho hai màn) và thêm quyết định #12 vào `AGENTS.md` để lần sau không lặp lại.
