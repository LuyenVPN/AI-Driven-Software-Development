# Đặc tả tính năng: Đặt lịch lặp hằng tuần (`weekly-booking`)

## 1. Vấn đề

Hiện tại ứng dụng `Đặt phòng họp` chỉ hỗ trợ đặt từng buổi đơn lẻ cho một ngày cụ thể. Khi người dùng (`Nam`) có các cuộc họp định kỳ hằng tuần (ví dụ họp giao ban thứ Hai hằng tuần), họ phải thao tác chọn lại phòng, nội dung, khung giờ và ngày cho từng tuần một, tốn thời gian và dễ sai sót.

Tính năng **đặt lịch lặp hằng tuần** cho phép đặt một chuỗi nhiều tuần liên tiếp trong một lần thao tác, xử lý minh bạch các tuần bị trùng lịch, và hỗ trợ hủy linh hoạt từng buổi hoặc các buổi còn lại trên màn hình `Lịch của tôi`.

---

## 2. Phạm vi

### Làm (In-scope)
- **Form `Đặt phòng`:**
  - Thêm tùy chọn bật/tắt **Lặp hằng tuần** (mặc định tắt để giữ nguyên luồng đặt 1 buổi).
  - Khi bật lặp hằng tuần, hiển thị ô chọn **Số tuần lặp** trong khoảng từ `2` đến `12` tuần (mặc định `4` tuần).
  - Tự động lặp vào đúng thứ của ngày bắt đầu (ví dụ chọn ngày bắt đầu là Thứ Hai `14/12/2026` với `4` tuần thì chuỗi gồm `14/12/2026`, `21/12/2026`, `28/12/2026`, `04/01/2027`).
- **Xử lý trùng lịch khi tạo chuỗi:**
  - Kiểm tra trùng khung giờ với các lịch `Đã đặt` hiện có cho từng ngày trong chuỗi.
  - Nếu có một số tuần bị trùng (nhưng vẫn còn ít nhất 1 tuần trống): hiển thị danh sách các ngày bị trùng (`DD/MM/YYYY`) và cho người dùng chọn **"Đặt các tuần còn trống"** hoặc **"Hủy thao tác"**.
  - Nếu tất cả các tuần đều bị trùng: báo lỗi rõ ràng và không tạo lịch nào.
- **Màn hình `Phòng họp`:**
  - Hiển thị từng buổi đã đặt thuộc chuỗi lặp trong ngày đang lọc dưới dạng `HH:MM–HH:MM đã đặt` bình thường như các lịch đơn.
  - Bấm `Đặt phòng này` vẫn chuyển sang màn `Đặt phòng` với phòng và ngày đã chọn sẵn (lặp mặc định tắt).
- **Màn hình `Lịch của tôi`:**
  - Mỗi buổi trong chuỗi hiển thị thành một thẻ riêng theo chuẩn hiện tại (`tiêu đề`, `tên phòng`, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn `Đã đặt` hoặc `Đã hủy`), kèm nhãn nhỏ `Lặp hằng tuần`.
  - Khi bấm `Hủy lịch` trên thẻ `Đã đặt` thuộc chuỗi lặp, hộp thoại xác nhận bằng tiếng Việt cho phép chọn:
    - **"Chỉ hủy buổi này"**: chỉ đổi trạng thái buổi đang chọn sang `Đã hủy`.
    - **"Hủy các buổi còn lại"**: đổi trạng thái buổi đang chọn và tất cả các buổi sau đó trong cùng chuỗi (đang ở trạng thái `Đã đặt`) sang `Đã hủy`; các buổi trước ngày đang chọn giữ nguyên.
    - **"Quay lại"**: đóng hộp thoại, giữ nguyên trạng thái `Đã đặt`.
  - Mọi buổi bị hủy đều chuyển sang trạng thái `Đã hủy` (không xóa bản ghi) và mở lại khung giờ đó để đặt mới.
- **Tuân thủ `AGENTS.md`:**
  - Màu chủ đạo `#b3121b` cho các nút hành động chính.
  - Ngày hiển thị trên giao diện dạng `DD/MM/YYYY`, dữ liệu trao đổi API dùng `YYYY-MM-DD`.
  - Trình bày dạng thẻ (card) xem được trên điện thoại, không dùng `<table>`.

### Không làm (Out-of-scope)
- Không hỗ trợ chọn nhiều thứ trong tuần (ví dụ Thứ 2, Thứ 4, Thứ 6) trong một chuỗi.
- Không hỗ trợ chọn điểm dừng theo ngày kết thúc (`DD/MM/YYYY`), lặp theo ngày/tháng/năm, hoặc lặp vô hạn.
- Không hỗ trợ sửa/chỉnh hàng loạt (đổi giờ, đổi phòng, đổi tiêu đề) cho các lịch đã đặt.
- Không gom nhiều buổi thành một thẻ nhóm đóng/mở trên `Lịch của tôi`.
- Không thêm đăng nhập, phân quyền hay quản lý (thêm/sửa/xóa) phòng họp.

---

## 3. Hành vi

### 3.1. Tạo lịch lặp trên màn hình `Đặt phòng`
1. Người dùng chọn `Phòng`, nhập `Nội dung`, chọn `Ngày` bắt đầu, khung giờ `Từ`–`Đến`.
2. Người dùng bật tùy chọn **Lặp hằng tuần** và chọn **Số tuần** (`2` đến `12`).
3. Khi bấm `Đặt phòng`:
   - **Không có tuần nào trùng:** Tạo toàn bộ `N` buổi liên tiếp cách nhau `7` ngày (cùng `roomId`, `owner = 'Nam'`, `title`, `startTime`, `endTime`, gắn chung một mã chuỗi lặp). Hiển thị thông báo thành công kèm số buổi đã đặt (ví dụ: `Đã đặt 4 buổi hằng tuần`).
   - **Có một phần tuần bị trùng:** Chưa lưu lịch nào; hiển thị thông báo/hộp xác nhận liệt kê các ngày bị trùng theo định dạng `DD/MM/YYYY` (và số tuần còn trống), kèm 2 lựa chọn:
     - **Đặt các tuần còn trống**: Lưu các buổi không trùng (gắn chung mã chuỗi lặp nếu có từ 1 buổi trở lên) và thông báo số buổi đã đặt thành công.
     - **Hủy thao tác**: Đóng thông báo/hộp xác nhận, giữ nguyên dữ liệu form để người dùng chỉnh lại ngày/giờ/phòng.
   - **Tất cả các tuần đều bị trùng:** Hiển thị thông báo lỗi (ví dụ: `Tất cả các tuần được chọn đều đã có lịch đặt`) và không tạo bản ghi nào.

### 3.2. Hiển thị trên `Phòng họp` và `Lịch của tôi`
- Trên `Phòng họp`: Khi lọc theo một ngày cụ thể, mọi buổi `Đã đặt` (cả lịch đơn lẫn lịch lặp) của phòng đó trong ngày đều xuất hiện trong danh sách khung giờ `HH:MM–HH:MM đã đặt`. Các buổi đã chuyển sang `Đã hủy` không còn chiếm khung giờ.
- Trên `Lịch của tôi`:
  - Hiển thị tất cả các buổi của `Nam`, mỗi buổi một thẻ.
  - Thẻ thuộc chuỗi lặp có thêm nhãn phụ `Lặp hằng tuần` để phân biệt với lịch đơn.
  - Thẻ đang `Đã đặt` có nút `Hủy lịch`; thẻ `Đã hủy` không có nút `Hủy lịch`.

### 3.3. Hủy lịch trên `Lịch của tôi`
- **Với lịch đơn:** Giữ nguyên hộp thoại xác nhận hiện tại (`Quay lại` / `Xác nhận hủy`).
- **Với lịch lặp (`Lặp hằng tuần`):**
  - Bấm `Hủy lịch` mở hộp thoại xác nhận bằng tiếng Việt, nêu rõ thông tin buổi đang chọn (`title`, `roomName`, `DD/MM/YYYY`, `HH:MM–HH:MM`).
  - Người dùng có 3 nút lựa chọn:
    - **Quay lại**: Không thay đổi dữ liệu, lịch giữ nguyên `Đã đặt`.
    - **Chỉ hủy buổi này**: Chỉ đổi trạng thái buổi đang chọn thành `Đã hủy`.
    - **Hủy các buổi còn lại**: Đổi trạng thái buổi đang chọn và mọi buổi có `date >= buổi đang chọn` trong cùng chuỗi (đang ở trạng thái `Đã đặt`) thành `Đã hủy`. Các buổi trước đó hoặc đã hủy trước đó giữ nguyên.
  - Sau khi hủy và tải lại trang, các thẻ đã hủy vẫn hiển thị với nhãn `Đã hủy`.

---

## 4. Các trường hợp biên

1. **Số tuần lặp ngoài phạm vi cho phép:** Nhập/gửi số tuần `< 2` hoặc `> 12` hoặc không phải số nguyên khi bật lặp hằng tuần -> báo lỗi hợp lệ hóa dữ liệu, không tạo lịch.
2. **Dữ liệu cơ bản không hợp lệ:** Thiếu `Nội dung`, `Từ >= Đến`, hoặc ngày không hợp lệ -> chặn ngay ở bước kiểm tra đầu vào trước khi kiểm tra trùng chuỗi.
3. **Trùng lịch với chính một buổi trước đó bị hủy:** Nếu khung giờ ở tuần thứ `k` trước đây từng đặt nhưng đã ở trạng thái `Đã hủy`, tuần thứ `k` được coi là **trống** và có thể đặt mới bình thường.
4. **Hủy "các buổi còn lại" khi một số buổi phía sau đã bị hủy lẻ trước đó:** Chỉ các buổi có `date >= buổi đang chọn` và đang ở trạng thái `Đã đặt` mới chuyển sang `Đã hủy`; các buổi đã `Đã hủy` từ trước giữ nguyên trạng thái `Đã hủy` (không lỗi).
5. **Hủy "các buổi còn lại" ở buổi cuối cùng của chuỗi:** Chỉ buổi cuối cùng chuyển sang `Đã hủy`, các buổi trước đó giữ nguyên `Đã đặt`.
6. **Chuyển tháng / chuyển năm khi cộng 7 ngày:** Ngày lặp cộng đúng 7 ngày theo lịch dương (ví dụ `28/12/2026` + 7 ngày -> `04/01/2027`, qua tháng `02` hoặc năm nhuận không bị lệch ngày).
7. **Chỉ còn 1 tuần trống khi bỏ qua các tuần trùng:** Nếu người dùng chọn `Đặt các tuần còn trống` và chỉ có 1 buổi được tạo, buổi đó vẫn được tạo thành công (nếu muốn gắn nhãn `Lặp hằng tuần` hoặc chỉ khi `>= 2` buổi đều cần nhất quán — nên giữ gắn mã chuỗi nếu tạo từ luồng lặp để hành vi hiển thị đồng nhất, hoặc hiển thị bình thường).
8. **Tải lại trang / thao tác trên thiết bị di động:** Toàn bộ thẻ `Lịch của tôi`, form `Đặt phòng`, hộp thoại liệt kê ngày trùng và hộp thoại xác nhận hủy phải hiển thị rõ ràng, không tràn ngang ở màn hình hẹp (mobile).

---

## 5. Tiêu chí nghiệm thu kiểm được trên web

1. **Tạo chuỗi lặp không trùng:**
   - Tại màn `Đặt phòng`, chọn phòng, nhập nội dung, chọn ngày `14/12/2026`, giờ `09:00–10:00`, bật `Lặp hằng tuần`, chọn `3` tuần rồi bấm `Đặt phòng`.
   - Giao diện báo thành công. Sang `Lịch của tôi` thấy đủ 3 thẻ cho `14/12/2026`, `21/12/2026`, `28/12/2026` với nhãn `Lặp hằng tuần` và trạng thái `Đã đặt`.
   - Sang `Phòng họp`, lọc ngày `21/12/2026` thấy phòng đó hiển thị `09:00–10:00 đã đặt`.
2. **Xử lý trùng một phần tuần:**
   - Đặt trước 1 lịch đơn vào `21/12/2026` lúc `14:00–15:00` cho cùng phòng.
   - Tạo lịch lặp `3` tuần bắt đầu từ `14/12/2026` lúc `14:00–15:00`.
   - Giao diện liệt kê rõ ngày bị trùng là `21/12/2026` và hiện 2 lựa chọn `Đặt các tuần còn trống` và `Hủy thao tác`.
   - Bấm `Hủy thao tác` -> kiểm tra `Lịch của tôi` không có thêm thẻ `14/12/2026` hay `28/12/2026`.
   - Thao tác lại và bấm `Đặt các tuần còn trống` -> `Lịch của tôi` có thêm 2 thẻ `14/12/2026` và `28/12/2026` trạng thái `Đã đặt`, không ghi đè lịch ngày `21/12/2026`.
3. **Xử lý trùng toàn bộ tuần:**
   - Thử đặt lại đúng chuỗi lặp ở mục 1 (`14/12/2026`, `09:00–10:00`, `3` tuần) -> giao diện báo lỗi tất cả các tuần đều bị trùng, không hiện nút đặt các tuần còn trống và không tạo thêm thẻ nào.
4. **Hủy thao tác trong hộp thoại xác nhận:**
   - Tại `Lịch của tôi`, bấm `Hủy lịch` trên một thẻ `Lặp hằng tuần` -> bấm `Quay lại` -> thẻ vẫn giữ trạng thái `Đã đặt`.
5. **Chỉ hủy 1 buổi trong chuỗi:**
   - Bấm `Hủy lịch` ở thẻ tuần 1 (`14/12/2026`) -> chọn `Chỉ hủy buổi này`.
   - Thẻ `14/12/2026` chuyển sang `Đã hủy` (mất nút `Hủy lịch`), 2 thẻ `21/12/2026` và `28/12/2026` vẫn là `Đã đặt`.
   - Tải lại trang: thẻ `14/12/2026` vẫn còn với trạng thái `Đã hủy`; sang `Phòng họp` lọc `14/12/2026` khung `09:00–10:00` đã trống trở lại (có thể đặt mới).
6. **Hủy các buổi còn lại từ giữa chuỗi:**
   - Tạo một chuỗi `3` tuần (`04/01/2027`, `11/01/2027`, `18/01/2027`).
   - Bấm `Hủy lịch` ở thẻ tuần 2 (`11/01/2027`) -> chọn `Hủy các buổi còn lại`.
   - Tuần 1 (`04/01/2027`) vẫn giữ trạng thái `Đã đặt`; tuần 2 (`11/01/2027`) và tuần 3 (`18/01/2027`) chuyển sang `Đã hủy`. Tải lại trang trạng thái vẫn giữ nguyên.
7. **Tuân thủ giao diện & định dạng:**
   - Mọi ngày hiển thị dạng `DD/MM/YYYY`, danh sách dùng thẻ (không dùng `<table>`), các nút chính dùng màu `#b3121b`, hiển thị tốt trên kích thước màn hình điện thoại.
