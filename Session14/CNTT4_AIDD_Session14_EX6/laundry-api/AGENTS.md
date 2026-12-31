# laundry-api: API của tiệm giặt ủi Cô Ba

Mã có từ 2024 (người viết cũ đã nghỉ), nhóm chị Linh nhận bảo trì từ 12/2026. Node 22, node:http, node:sqlite, không framework, không gói npm.

## Lệnh
- Chạy test (phải qua hết trước khi báo xong): `npm test`
- Gọi thử API trên dữ liệu mẫu trong bộ nhớ: `node scripts/try-api.js GET /orders/3`
- Gọi thử có thân yêu cầu: `node scripts/try-api.js POST /orders phone=0900000101 service=wash_dry kg=3.5`
- Nhiều lời gọi trên cùng dữ liệu, đặt giờ hiện tại: `LAUNDRY_API_NOW="2026-12-21 19:40:00" node scripts/try-api.js POST /orders/5/return + GET /orders/5`

## Cấu trúc thư mục
- `src/server.js`: bảng route, bắt lỗi chung (ghi log, trả 500)
- `src/routes/`: hàm xử lý route theo nhóm (customers, orders, report)
- `src/pricing.js`: tính tiền theo kg, dịch vụ và dòng hóa đơn (mã cũ, dài, chưa có test)
- `src/db.js`: mở SQLite, tạo bảng customers, orders, settings, nạp `data/sample-data.json`
- `src/utils/`: `http.js` (sendJson, sendError, readBody), `dates.js` (now, isDate), `phone.js` (normalizePhone), `money.js` (vnd)
- `test/`: test chạy bằng node --test; `test/helpers.js` có startApp chạy app với dữ liệu riêng

## Quy ước code
- Câu SQL luôn dùng tham số `?` của node:sqlite: `db.prepare('SELECT ... WHERE id = ?').get(id)`; không nối chuỗi người gõ vào câu SQL
- Lỗi trả bằng `sendError(res, status, code, message)`; không nuốt lỗi: không để `catch` rỗng, không đổi lỗi thành mảng rỗng hay `null`; lỗi không lường trước thì để `src/server.js` ghi log và trả 500
- Giờ hiện tại lấy bằng `now()` (giờ Việt Nam, dạng `YYYY-MM-DD HH:MM:SS`, test đặt qua LAUNDRY_API_NOW); không dùng `new Date()` trong `src/routes`
- Số điện thoại chuẩn hóa bằng `normalizePhone()`; tiền in ra bằng `vnd()`; trước khi viết hàm mới, tìm trong `src/utils/` xem đã có chưa
- Khóa, mật khẩu đọc từ biến môi trường (mẫu ở `.env.example`, tệp `.env` không vào git); không ghi khóa vào mã, không in khóa ra log
- Tên hàm xử lý route: handle + Động từ + Danh từ (handleGetOrder, handleReturnOrder); trường JSON viết snake_case

## Không được làm
- Không sửa `data/`, `scripts/`, `package.json`, `.gitignore`, `.env.example`
- Không sửa test có sẵn; thêm test mới thì tạo tệp mới trong `test/`
- Không cài gói npm
- Không git commit, không merge nhánh; người giao việc đọc diff và tự commit
