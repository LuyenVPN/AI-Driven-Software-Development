# Tài liệu bàn giao: Giặt Là Cô Ba

Người bàn giao: duong duc loc (lớp CNTT4)                    Ngày: 31/12/2026

> Agent dùng trong bài là Claude Code (Claude Opus 5.6), không phải Antigravity. Agent làm cả phần chạy app, chụp màn hình và soạn tài liệu này. Cột "Kiểm bằng cách" ghi đúng phép kiểm đã chạy.

## App làm gì

Web nhỏ chạy ở quầy để ghi phiếu giặt: nhập khách, số kg, dịch vụ; tính tiền; chuyển trạng thái cho tới lúc trả đồ; xem tiền thu trong ngày.

| Tệp | Vai trò |
|---|---|
| `server.js` | Máy chủ: API, tạo và nâng cấp bảng `orders`, phục vụ `dist/` |
| `src/App.jsx` | Toàn bộ giao diện |
| `src/pricing.js` | Giá và công thức tính tiền, dùng chung cho máy chủ và giao diện |
| `shop.db` | Dữ liệu SQLite, không đưa lên git |
| `test/` | Test chạy máy chủ thật trên cơ sở dữ liệu tạm |

## Cách chạy và kiểm

    npm install
    npm run build
    npm start        # http://localhost:4310
    npm test         # 23 test

## Sơ đồ

Các phần của app:

```mermaid
flowchart LR
  User["Nhân viên quầy"] --> UI["Giao diện React (src/App.jsx)"]
  UI -->|"GET, POST /api/orders"| Server["Máy chủ Node (server.js)"]
  UI -->|"POST /api/orders/:id/status"| Server
  UI -->|"GET /api/report"| Server
  UI -->|"tạm tính"| Pricing["src/pricing.js"]
  Server -->|"thành tiền"| Pricing
  Server --> DB[("shop.db, bảng orders")]
  Server -->|"phục vụ tệp đã build"| Dist["dist/"]
```

Vòng đời một phiếu:

```mermaid
stateDiagram-v2
  [*] --> received: Lưu phiếu
  received --> washing: Chuyển Đang giặt
  received --> cancelled: Huỷ
  washing --> ready: Chuyển Chờ trả
  ready --> delivered: Chuyển Đã trả, ghi ngày trả
  delivered --> [*]
  cancelled --> [*]
```

`received` là "Mới nhận", `washing` là "Đang giặt", `ready` là "Chờ trả", `delivered` là "Đã trả", `cancelled` là "Đã huỷ".

Ba điều agent giải thích đã được đối chiếu với app đang chạy (bản gốc):

| Điều agent nói | Kiểm bằng cách | Đúng hay sai |
|---|---|---|
| App chạy ở cổng 4310, không phải 3000 | Chạy `npm start`, mở http://localhost:4310, thấy danh sách phiếu ([ảnh](evidence/00-original-app.png)) | Đúng |
| Dữ liệu nằm trong `shop.db`, không phải `data.json` | Xem thư mục sau khi chạy: có `shop.db`, không có `data.json` | Đúng |
| Chức năng xuất CSV không còn | Gọi `/api/export`, nhận `{"error":"Không tìm thấy"}`; trên màn hình không có nút xuất | Đúng |
| Chỉ phiếu "Mới nhận" mới huỷ được | Trên màn hình, nút Huỷ chỉ có ở phiếu #4 và #5 (Mới nhận), không có ở #1, #2, #3 ([ảnh](evidence/02-bug-saved-100000.png)) | Đúng |

## README cũ sai ở đâu

| README cũ viết | Thực tế |
|---|---|
| Chạy bằng `npm run server` | Không có lệnh này (`Missing script: "server"`). Đúng là `npm start` |
| Không nhắc `npm run build` | Chưa build thì trang chủ báo "Chưa có giao diện" |
| Mở http://localhost:3000 | Cổng 4310, đổi được bằng `PORT` |
| Giảm 10% từ 10 kg | Bảng giá ở quầy là từ 5 kg |
| Trạng thái: đang nhận, đang giặt, đã trả | Thiếu "Chờ trả" và "Đã huỷ" |
| Xuất CSV doanh thu cuối tháng | Đã bỏ, trong `server.js` chỉ còn đoạn ghi chú. Chỉ có doanh thu trong ngày |
| Lưu trong `data.json`, muốn xoá dữ liệu thì xoá tệp | Lưu trong `shop.db` |

README đã được viết lại cho đúng.

## Phiếu lỗi #7

- **Cách tái hiện:** nhập phiếu giặt sấy 5 kg. Màn hình tạm tính [90.000](evidence/01-bug-preview-90000.png), bấm lưu thì phiếu ghi [100.000](evidence/02-bug-saved-100000.png).
- **Nguyên nhân:** công thức tính tiền được chép thành hai bản. Bản trên màn hình giảm giá khi cân nặng `>= 5`, bản ở máy chủ chỉ giảm khi `> 5`. Đúng 5 kg thì hai bản cho hai số khác nhau, và số được lưu là số của máy chủ.
- **Còn bị ở đâu nữa:** thử 4,9; 5; 5,1; 7; 10 kg với cả ba dịch vụ. Chỉ đúng 5 kg bị sai, và sai ở **cả ba dịch vụ**.
- **Đã sửa gì:** đổi `>` thành `>=` trong hàm tính tiền ở `server.js`, một dòng. Sau đó, khi làm giặt gấp, hai bản công thức được gộp vào `src/pricing.js` để không lệch nhau lần nữa.
- **Test đỏ trước, xanh sau:**

  Trước khi sửa ([đầy đủ](evidence/03-test-red.txt)): `# tests 9`, `# pass 6`, `# fail 3`

      wash 5 kg:      75000 !== 67500
      wash_dry 5 kg:  100000 !== 90000
      wash_iron 5 kg: 150000 !== 135000

  Sau khi sửa ([đầy đủ](evidence/04-test-green.txt)): `# tests 9`, `# pass 9`, `# fail 0`. Trên web, phiếu mới 5 kg lưu đúng [90.000](evidence/07-bug-fixed-90000.png).
- **Phiếu đã lưu sai trước đó:** **chưa sửa**, vì yêu cầu đổi ghi phiếu cũ giữ nguyên giá. Phiếu #4 của chị Hạnh vẫn là 100.000, thu dư 10.000 so với bảng giá. **Cô Ba là người quyết** hoàn tiền hay không. Câu truy vấn tìm mọi phiếu cùng loại, chỉ đọc:

  ```sql
  SELECT id, customer, phone, total FROM orders
  WHERE weight = 5 AND express = 0 AND status <> 'cancelled'
    AND total = 5 * CASE service WHEN 'wash' THEN 15000 WHEN 'wash_dry' THEN 20000 ELSE 30000 END;
  ```

## Yêu cầu đổi: giặt gấp

- **Đã đổi gì:**
  - Ô đánh dấu **Giặt gấp** khi nhập phiếu, nhãn **GẤP** trong danh sách ([ảnh](evidence/09-express-saved-list.png)).
  - Cộng 30% sau khi giảm giá: 3 kg giặt sấy gấp là 78.000, 5 kg là [117.000](evidence/08-express-preview-117000.png).
  - Phiếu gấp hẹn trả trong ngày, phiếu thường vẫn sau 2 ngày.
  - `POST /api/orders` nhận `express`. Bỏ trống là `false`; giá trị khác `true`/`false` (ví dụ chuỗi `"true"`) bị trả lỗi 400 để không tính nhầm tiền.
  - Tạm tính và số lưu cùng gọi một hàm nên luôn bằng nhau.
- **Dữ liệu cũ được giữ bằng cách nào:** lúc khởi động, nếu bảng `orders` chưa có cột `express` thì thêm cột với giá trị mặc định 0. Không tạo lại bảng, không tính lại tiền.
- **Đã thử ra sao:** tạo 20 phiếu bằng bản cũ, tắt máy chủ, chép `shop.db` thành `shop-backup-before-express.db`, rồi chạy bản mới trên `shop.db`. So từng dòng với bản dự phòng: [0 phiếu thay đổi](evidence/10-old-data-compare.txt). `test/express.test.js` cũng kiểm việc này, kể cả khi khởi động hai lần.
- **Cách quay lại bản trước:**
  1. Tắt máy chủ, chép `shop.db` ra một bản dự phòng.
  2. `git revert` commit "feat: add express orders...", rồi `npm run build` và `npm start`.
  3. Giữ nguyên `shop.db`. Đã thử `server.js` của commit gốc trên dữ liệu đã nâng cấp: đọc được mọi phiếu và lưu được phiếu mới. Phiếu gấp vẫn giữ số tiền, chỉ mất nhãn GẤP.
  4. Chỉ chép lại bản dự phòng khi `shop.db` hỏng, vì làm vậy sẽ mất các phiếu nhập sau lúc sao lưu.

## Rủi ro và nợ kỹ thuật (chưa làm)

Lỗi có từ trước, tìm thấy khi review:

1. **Một yêu cầu sai có thể làm sập máy chủ.** Mở `/assets` hoặc gửi `phone` dạng mảng thì tiến trình thoát, vì không có chỗ bắt lỗi chung. Nên sửa trước nhất.
2. Số kg kiểm lỏng: qua API, `true` được hiểu là 1 kg và 0,00001 kg được lưu với giá 0 đồng.
3. Không có đăng nhập: ai vào được địa chỉ máy chủ đều xem được số điện thoại khách và sửa phiếu.
4. `npm audit` báo vite 7.1.5 có lỗ hổng mức nghiêm trọng. Vite chỉ dùng lúc build và `npm run dev`, không chạy ở `npm start`. Có bản vá 7.3.8, chưa nâng vì ngoài phạm vi.
5. Dữ liệu mẫu vẫn chứa phiếu chị Hạnh giá 100.000, và tự nạp vào cơ sở dữ liệu trống.
6. `server.js` gộp mọi việc vào một tệp, tên biến ngắn, trộn `var` và `const`.

Từ thay đổi lần này:

7. Số kg lẻ hơn 0,1 kèm giặt gấp có thể thấp hơn 1 đồng do làm tròn (8,03 kg giặt gấp ra 140.926 thay vì 140.927). Ô nhập có bước 0,1 nên thực tế khó gặp.
8. Chưa có test tự động cho giao diện, mới kiểm bằng trình duyệt và ảnh chụp.

Cần hỏi cô Ba:

- Nhận phiếu gấp tới mấy giờ? Hiện phiếu gấp nhập lúc 22 giờ vẫn hẹn trả trong ngày.
- Phiếu gấp có cần đưa lên đầu danh sách không? Hiện chỉ có nhãn GẤP, thứ tự vẫn là phiếu mới nhất trước.
