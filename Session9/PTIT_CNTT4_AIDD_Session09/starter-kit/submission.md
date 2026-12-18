# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 09
- **Họ và tên:** Nguyễn Quang Vinh
- **Lớp:** CNTT4
- **Link repository GitHub:** https://github.com/vinhxoseven/PTIT_CNTT4_AIDD_Session09.git
- **Hệ điều hành:** Windows
- **Phiên bản Java, Node.js:** OpenJDK 17.0.18 (Temurin), Node.js v22.18.0

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

Ghi đường dẫn các tệp quy ước dự án, đặc tả và kế hoạch trong repository (giảng viên chấm trực tiếp trên các tệp này). Ghi rõ tệp và mục chứa quyết định của bạn về trường hợp xuất kho khi không đủ tồn kho (mục 4.3):

```text
- Quy ước dự án: starter-kit/stockroom-supply/AGENTS.md
- Đặc tả: starter-kit/stockroom-supply/docs/specs/stockroom-supply.md
  + Quyết định trường hợp xuất kho khi không đủ tồn kho (mục 2.3): Từ chối xuất kho với HTTP 409 Conflict ("Not enough stock to issue this request"), giữ nguyên tồn kho và trạng thái APPROVED để tránh tồn kho âm.
- Kế hoạch triển khai: starter-kit/stockroom-supply/docs/plans/stockroom-supply.md
```

---

## 2. Bằng chứng chạy thật – mục 4.1 (Tạo yêu cầu, lọc theo tháng, duyệt)

Ghi đầu vào và kết quả chạy thật: ca thành công và ca lỗi (VD: tạo yêu cầu sai quy cách, lọc tháng `2026-12`, tháng sai, duyệt yêu cầu đã qua ngày cần, duyệt yêu cầu không tồn tại).

```shell
.\starter-kit\stockroom-supply\backend\gradlew.bat -p starter-kit\stockroom-supply\backend test
```

```text
IssueRequestServiceTest (6/6 passed, 0 failures, 0 skipped):
- createRequest_rejectsNonMultipleOfPackSize(): quantity=7 với packSize=5 -> ném ApiException HTTP 400.
- listRequests_filtersByYearAndMonthStrictly(): lọc month=2026-12 chỉ trả về phiếu tháng 12/2026 (loại phiếu 2025-12); month=2026-13 -> ném ApiException HTTP 400.
- approveRequest_checksNotFoundAndPastNeededDate(): id=999 -> HTTP 404; id=3 (neededDate=2026-12-17 < today=2026-12-18) -> HTTP 409.
(Lưu ý: Cần cập nhật DB_PASSWORD trong .env và chạy database/init.sql trước khi chạy bootRun với MySQL thật.)
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Tăng số lượng và lịch sử)

Ghi các ca: thêm 1–20 đơn vị, thêm từ 21 đơn vị, tăng vượt tồn kho, tăng bằng đúng tồn kho, tăng lần thứ 4, số lượng mới sai, yêu cầu đã qua ngày cần, xem lịch sử.

```shell
.\starter-kit\stockroom-supply\backend\gradlew.bat -p starter-kit\stockroom-supply\backend test
```

```text
IssueRequestServiceTest.increaseQuantity_calculatesTieredFeesAndEnforcesLimit() PASSED:
- Thêm 50 đơn vị (từ 100 lên 150, unitPrice=6000): 20*6000 + 20*5400 + 10*4800 = 276000 VND; modifyCount tăng lên 1; lưu bản ghi QuantityIncreaseLog.
- Tăng lần thứ 4 khi modifyCount == 3 -> ném ApiException HTTP 409 ("Maximum increase limit (3) reached").
- Các biên khác đã cài đặt trong IssueRequestService.increaseQuantity: newQuantity <= oldQuantity / addedUnits > 60 / sai packSize -> 400; neededDate < today / newQuantity > stockQuantity -> 409; GET /api/requests/{id} trả { request, history }.
```

---

## 4. Bằng chứng chạy thật – mục 4.3 (Xuất kho và báo cáo)

Ghi các ca: phí quản lý làm tròn xuống, phí quản lý tối thiểu, giao tận nơi có phí và được miễn phí, tồn kho giảm sau khi xuất, cách giao sai, xuất yêu cầu chưa duyệt, xuất khi không đủ tồn kho (theo quyết định của bạn), báo cáo một tháng, báo cáo sai tham số.

```shell
.\starter-kit\stockroom-supply\backend\gradlew.bat -p starter-kit\stockroom-supply\backend test
```

```text
IssueRequestServiceTest.issueRequest_appliesHandlingFeeDeliveryFeeAndRejectsInsufficientStock() PASSED:
- Không đủ tồn kho (id=8, quantity=40 > stock=30) -> ném ApiException HTTP 409, stockQuantity giữ nguyên 30.
- Phiếu nhỏ (subtotal=200000, DOOR): handlingFee=10000 (tối thiểu), deliveryFee=30000, totalAmount=240000, stock giảm từ 300 xuống 250.
- Phiếu lớn (subtotal=2500000, DOOR): handlingFee=50000 (2% làm tròn xuống hàng nghìn), deliveryFee=0 (miễn phí >= 2.000.000), totalAmount=2550000.
IssueRequestServiceTest.monthlyReport_aggregatesIssuedRequestsByMonth() PASSED:
- GET /api/reports/monthly?month=2026-12 chỉ tổng hợp phiếu ISSUED có issuedDate trong 2026-12 (totalRequests=1, totalAmount=2937000), loại phiếu năm 2025-12.
```

---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | `r.getNeededDate().getMonthValue() == targetMonth.getMonthValue()` (`IssueRequestService.java` dòng 232 trong diff) | Chỉ so sánh tháng mà bỏ qua năm. Khi lọc `month=2026-12`, kết quả trả lẫn cả phiếu tháng 12/2025 (ID 20, 21 trong `init.sql`). | Dùng `YearMonth.from(r.getNeededDate()).equals(targetMonth)` để khớp cả năm và tháng. |
| 2 | `issueRequestRepository.findById(requestId).get()` (`IssueRequestService.java` dòng 285 trong diff) | Gọi `.get()` trực tiếp không kiểm tra tồn tại; khi `requestId` không có trong DB sẽ ném `NoSuchElementException` (HTTP 500) thay vì 404. | Dùng `findRequest(requestId)` (hoặc `.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found"))`). |
| 3 | `if (request.getModifyCount() > MAX_INCREASE_COUNT)` (`IssueRequestService.java` dòng 306 trong diff) | Sai toán tử so sánh (`>` thay vì `>=`). Phiếu ID 7 trong `init.sql` đã có `modify_count = 3`, `3 > 3` là `false` nên vẫn cho tăng lần thứ 4. | Sửa thành `if (request.getModifyCount() >= MAX_INCREASE_COUNT)`. |

---

## 6. Git, phạm vi sửa và build (mục 4.5)

Dán kết quả `git log --oneline`, `git diff --stat <commit đầu> HEAD`, `git status` và `npm run build` (trong `frontend/`). Ghi 1–2 câu nhận xét: có tệp nào bị sửa ngoài phạm vi không.

```text
git log --oneline:
f6ad063 test: add JUnit tests for 4.1, 4.2, and 4.3 business rules
d9c03df feat(frontend): add month filter, approve, increase history, issue, and report UI
783b4e7 feat(4.3): add stock issue with fees, custom stock rule, and monthly report
e3ad8c8 feat(4.2): add quantity increase with tiered fee and MySQL history
b7690ba feat(4.1): add packSize validation, month filter, and request approval
533703a docs: add project conventions, specification, and implementation plan
bff13c0 chore: initial starter-kit

git diff --stat bff13c0 HEAD:
 starter-kit/stockroom-supply/AGENTS.md             |  23 +++
 .../controller/IssueRequestController.java         |  34 +++-
 .../com/stockroom/controller/ReportController.java |  23 +++
 .../com/stockroom/dto/IncreaseQuantityRequest.java |  13 ++
 .../com/stockroom/dto/IssueDeliveryRequest.java    |  13 ++
 .../com/stockroom/model/QuantityIncreaseLog.java   |  51 +++++
 .../repository/QuantityIncreaseLogRepository.java  |   9 +
 .../com/stockroom/service/IssueRequestService.java | 226 ++++++++++++++++++++-
 .../stockroom/service/IssueRequestServiceTest.java | 182 +++++++++++++++++
 .../docs/plans/stockroom-supply.md                 |  23 +++
 .../docs/specs/stockroom-supply.md                 |  50 +++++
 starter-kit/stockroom-supply/frontend/src/App.jsx  | 160 ++++++++++++++-
 .../frontend/src/api/requestsApi.js                |  37 +++-

npm run build (trong frontend/):
vite v5.4.21 building for production...
✓ 32 modules transformed.
dist/index.html                   0.42 kB │ gzip:  0.29 kB
dist/assets/index-D5ARogeF.css    0.97 kB │ gzip:  0.47 kB
dist/assets/index-CzRwGvL1.js   150.97 kB │ gzip: 48.42 kB
✓ built in 1.06s

Nhận xét: Không có tệp nào bị sửa ngoài phạm vi (`database/init.sql`, `.env.example`, `sample-agent.diff` được giữ nguyên).
```
