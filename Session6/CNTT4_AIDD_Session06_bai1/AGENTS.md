# AGENTS.md — App đặt phòng họp

Các quyết định của nhóm (tin nhắn 02/12–10/12 và ảnh trong `docs/design/`). Mỗi mục kèm cách kiểm trên trình duyệt (`npm run server` + `npm run dev`, mở http://localhost:5190).
Những điều code hiện có đã thể hiện rõ (lưu ngày dạng `2026-12-14`, kiểm tra trùng giờ, chỉ có API đọc phòng) thì không nhắc lại ở đây; giữ nguyên chúng.

1. **Ba màn, có thanh điều hướng như mockup:** "Đặt phòng", "Phòng họp", "Lịch của tôi".
   Kiểm: bấm từng mục thì đổi đúng màn. "Phòng họp" liệt kê các phòng kèm sức chứa và các giờ đã đặt trong ngày đang chọn.

2. **Màu công ty `#b3121b`** dùng cho nút chính (ví dụ "Đặt phòng", "Đặt phòng này") và mục điều hướng đang chọn.
   Kiểm: DevTools cho thấy nút chính và mục đang chọn có màu `rgb(179, 18, 27)`.

3. **Ngày hiển thị cho người dùng có dạng ngày/tháng/năm, ví dụ `14/12/2026`.** Dữ liệu và API vẫn dùng `2026-12-14`.
   Kiểm: không có chữ `2026-12-14` nào trên màn hình, chỉ thấy `14/12/2026`.

4. **Danh sách nào cũng trình bày bằng thẻ, không dùng `<table>`.** Thẻ phải xem tốt trên điện thoại.
   Kiểm: không có thẻ `<table>` trong DOM. Ở chế độ di động rộng 375px, các thẻ xếp thành một cột và không có thanh cuộn ngang.

5. **Hủy lịch thì đổi trạng thái thành "Đã hủy", không xóa dòng.**
   Kiểm: sau khi hủy, thẻ vẫn còn trong "Lịch của tôi", có nhãn "Đã hủy" và không còn nút "Hủy lịch". Tải lại trang thì thẻ vẫn còn.

6. **Lịch đã hủy không còn giữ phòng.** Suy ra từ mục 5, nhóm chưa nói thẳng.
   Kiểm: hủy lịch 09:00–10:00 ở Phòng Sen thì màn "Phòng họp" không còn báo giờ đó đã đặt, và đặt lại đúng giờ đó thì thành công.

7. **Phải hỏi lại trước khi hủy.**
   Kiểm: bấm "Hủy lịch" thì hiện hộp hỏi xác nhận. Chọn không đồng ý thì lịch vẫn ở trạng thái "Đã đặt".

8. **App không thêm, sửa hay xóa phòng.** Phòng họp do bộ phận hành chính quản lý.
   Kiểm: không có nút hay form nào để thêm, sửa hoặc xóa phòng trên bất kỳ màn nào.

9. **Chưa có đăng nhập. Người dùng duy nhất là Nam; "Lịch của tôi" chỉ hiện lịch của Nam.**
   Kiểm: mở app thì vào thẳng, không có màn đăng nhập. Lịch mới đặt có người đặt là Nam. Lịch "Phỏng vấn" của Hà trong dữ liệu mẫu không xuất hiện ở "Lịch của tôi".

10. **Mọi chữ hiện cho người dùng bằng tiếng Việt**, kể cả thông báo thành công/lỗi và hộp hỏi lại khi hủy.
    Kiểm: đặt thành công, đặt trùng giờ, hủy lịch: mọi thông báo và nút trong hộp hỏi lại đều là tiếng Việt.

11. **Không chép tên, ảnh hay dữ liệu giả trong mockup vào app.** Mockup chỉ dùng để tham khảo bố cục và kiểu dáng. Mọi nội dung hiển thị phải lấy từ API.
    Kiểm: lịch "Ôn tập sprint" (11/12/2026) không có trong app nếu chưa ai tạo nó, và không có ảnh nào lấy từ `docs/design`.

12. **Ô nhập ngày nhập sai thì báo lỗi tiếng Việt ngay dưới ô**, không âm thầm giữ ngày cũ. Bổ sung sau lượt B: màn "Phòng họp" nhập `32/13/2026` mà không có thông báo nào.
    Kiểm: ở "Phòng họp" và "Đặt phòng", gõ `32/13/2026` thì thấy "Ngày phải có dạng ngày/tháng/năm, ví dụ 14/12/2026" dưới ô; gõ lại ngày đúng thì dòng lỗi biến mất.
