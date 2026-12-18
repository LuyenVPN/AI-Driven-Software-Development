# Đặc tả hệ thống StockRoom Supply (Mã đề 09)

## 1. Tổng quan
Hệ thống quản lý yêu cầu xuất kho vật tư nội bộ gồm Backend Spring Boot (Java 17, MySQL) và Frontend React (Vite). Ngày hệ thống mặc định `STOCKROOM_TODAY=2026-12-18`.

## 2. Quy tắc nghiệp vụ chi tiết

### 2.1. Tạo yêu cầu, lọc theo tháng và duyệt (Mục 4.1)
- **Tạo yêu cầu (`POST /api/requests`)**:
  - `departmentName` không rỗng, `materialId` tồn tại (404 nếu không thấy).
  - `neededDate` đúng định dạng `YYYY-MM-DD` và `>= today` (400 nếu sai/quá khứ).
  - `quantity >= 1` và phải là bội số của `material.packSize` (`quantity % packSize == 0`, 400 nếu vi phạm).
  - `quantity <= material.stockQuantity` (409 nếu không đủ tồn kho).
- **Lọc danh sách (`GET /api/requests?status=...&month=YYYY-MM`)**:
  - `status` thuộc `{PENDING, APPROVED, ISSUED, REJECTED}` (400 nếu sai).
  - `month` đúng định dạng `YYYY-MM` và là tháng hợp lệ (400 nếu sai). Lọc theo đúng cả **năm và tháng** của `neededDate`.
- **Duyệt yêu cầu (`POST /api/requests/{id}/approve`)**:
  - 404 nếu `id` không tồn tại.
  - 409 nếu trạng thái khác `PENDING` hoặc `neededDate < today`.
  - Chuyển trạng thái sang `APPROVED`.

### 2.2. Tăng số lượng và lịch sử (Mục 4.2)
- **Xem chi tiết & lịch sử (`GET /api/requests/{id}`)**:
  - Trả `{ request, history }` từ bảng `quantity_increase_logs` sắp xếp theo `id` tăng dần. 404 nếu không tìm thấy.
- **Tăng số lượng (`POST /api/requests/{id}/increase`)**:
  - Body `{ "newQuantity": number }`. 400 nếu thiếu `newQuantity`.
  - 404 nếu yêu cầu không tồn tại.
  - 409 nếu trạng thái không phải `PENDING` hoặc `APPROVED`.
  - 400 nếu `newQuantity <= quantity`, hoặc `addedUnits = newQuantity - quantity > 60`, hoặc `newQuantity % packSize != 0`.
  - 409 nếu `neededDate < today`, hoặc `modifyCount >= 3`, hoặc `newQuantity > material.stockQuantity`.
  - Phí tăng thêm theo bậc:
    - Đơn vị 1–20: 100% `unitPrice`
    - Đơn vị 21–40: 90% `unitPrice`
    - Đơn vị 41–60: 80% `unitPrice`
  - Cập nhật `quantity`, `modifyCount += 1`, `addedAmount += fee`; lưu bản ghi vào `quantity_increase_logs`.

### 2.3. Xuất kho và báo cáo tháng (Mục 4.3)
- **Quyết định trường hợp xuất kho khi không đủ tồn kho**:
  - Khi `POST /api/requests/{id}/issue`, nếu `request.quantity > material.stockQuantity`, hệ thống **từ chối xuất kho** với HTTP `409 Conflict` (`"Not enough stock to issue this request"`), giữ nguyên tồn kho và trạng thái `APPROVED` để tránh âm kho.
- **Xuất kho (`POST /api/requests/{id}/issue`)**:
  - Body `{ "deliveryType": "PICKUP" | "DOOR" }`. 400 nếu thiếu hoặc sai giá trị.
  - 404 nếu không tìm thấy yêu cầu; 409 nếu trạng thái khác `APPROVED` hoặc không đủ tồn kho.
  - `subtotal = baseAmount + addedAmount`.
  - `handlingFee = max(10000, floor(subtotal * 0.02 / 1000) * 1000)` (2% làm tròn xuống hàng nghìn, tối thiểu 10.000 VND).
  - `deliveryFee`: `0` nếu `PICKUP` hoặc `subtotal >= 2.000.000`; ngược lại `30.000` VND.
  - `totalAmount = subtotal + handlingFee + deliveryFee`.
  - Trừ `material.stockQuantity -= request.quantity`, cập nhật `status = ISSUED`, `issuedDate = today`.
- **Báo cáo tháng (`GET /api/reports/monthly?month=YYYY-MM`)**:
  - `month` bắt buộc đúng `YYYY-MM` (400 nếu thiếu hoặc sai).
  - Tổng hợp các yêu cầu `ISSUED` có `YearMonth.from(issuedDate).equals(month)`: số phiếu, tổng số lượng, tổng tiền hàng, tổng phí quản lý, tổng phí giao hàng, tổng thanh toán và thống kê theo nhóm vật tư (`category`).
