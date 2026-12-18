# Kế hoạch triển khai StockRoom Supply

**Spec:** `docs/specs/stockroom-supply.md`

## Task 1: Mục 4.1 – Quy cách, lọc theo tháng và duyệt yêu cầu
- Cập nhật `IssueRequestService.createRequest` kiểm tra `quantity % material.getPackSize() == 0`.
- Cập nhật `IssueRequestController` và `IssueRequestService.listRequests(status, month)` lọc theo `YearMonth` (cả năm và tháng).
- Thêm `POST /api/requests/{id}/approve`.
- Kiểm chứng: `.\gradlew.bat test` và thử API `POST /api/requests`, `GET /api/requests?month=2026-12`, `POST /api/requests/{id}/approve`.

## Task 2: Mục 4.2 – Tăng số lượng theo bậc và lịch sử MySQL
- Tạo entity `QuantityIncreaseLog`, `QuantityIncreaseLogRepository`, DTO `IncreaseQuantityRequest`.
- Thêm `GET /api/requests/{id}` và `POST /api/requests/{id}/increase` với đầy đủ kiểm tra biên (`modifyCount >= 3`, `addedUnits <= 60`, `packSize`, tồn kho, ngày cần).
- Kiểm chứng: `.\gradlew.bat test` và thử API tăng 1–20, >= 21, lần 4, vượt tồn kho, xem lịch sử.

## Task 3: Mục 4.3 – Xuất kho, phí, quy tắc tồn kho và báo cáo tháng
- Tạo DTO `IssueDeliveryRequest`, thêm `POST /api/requests/{id}/issue` và `GET /api/reports/monthly`.
- Áp dụng quyết định từ chối xuất kho (409) khi không đủ tồn kho.
- Kiểm chứng: `.\gradlew.bat test` và thử API xuất kho `PICKUP`/`DOOR`, thiếu tồn kho, báo cáo tháng.

## Task 4: Frontend UI và kiểm thử tích hợp
- Cập nhật `frontend/src/api/requestsApi.js` và `frontend/src/App.jsx` hỗ trợ lọc tháng, duyệt, tăng số lượng, xem lịch sử, xuất kho và báo cáo tháng.
- Chạy `npm run build` trong `frontend/`, viết unit test JUnit cho service, chạy app thật với MySQL và hoàn thiện `submission.md`.
