# Hướng dẫn triển khai ứng dụng Đặt phòng họp (`docs/deploy.md`)

## 1. Yêu cầu hệ thống

- **Node.js:** `>= 22.13.0` (ứng dụng dùng `node:sqlite` tích hợp sẵn trong Node.js, không cần cài thêm driver CSDL ngoài).
- **npm:** đi kèm Node.js.
- Không cần khóa API hay biến môi trường bí mật.

## 2. Chạy bản production ở máy cục bộ

```bash
npm install
npm test
npm run build
npm start
```

Mặc định ứng dụng phục vụ cả API và giao diện đã build (`dist/`) tại:
- `http://localhost:5191`
- Kiểm tra nhanh sức khỏe server: `GET /api/health` → `{"ok":true}`

Có thể cấu hình qua biến môi trường (tùy chọn):
- `PORT`: cổng lắng nghe (mặc định `5191`, các nền tảng cloud như Render/Railway tự truyền biến này).
- `DB_PATH`: đường dẫn file SQLite (mặc định `server/data.db`).

## 3. Đưa lên mạng (ví dụ Render Web Service)

1. Đẩy mã nguồn (kèm nhánh `main` và tag `v0.2`) lên GitHub.
2. Tạo một **Web Service** mới trên Render (hoặc Railway / Fly.io) kết nối tới repo GitHub này:
   - **Runtime:** Node
   - **Node version:** `>= 22.13.0` (thiết lập biến môi trường `NODE_VERSION=22.13.0` hoặc cao hơn, theo `package.json` `engines.node`)
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. (Khuyến nghị nếu muốn giữ dữ liệu qua các lần deploy) Gắn Persistent Disk và đặt `DB_PATH=/var/data/data.db`.
4. Sau khi deploy xong:
   - Mở URL bản chạy, kiểm tra `GET /api/health` trả `{"ok":true}`.
   - Kiểm tra 3 màn hình `Đặt phòng`, `Phòng họp`, `Lịch của tôi` hoạt động bình thường.
   - Ghi URL bản chạy lên đầu `README.md` và cập nhật `docs/evidence/verification.md`.

## 4. Cách quay lại bản 0.1 nếu có sự cố (Rollback)

```bash
git checkout v0.1
npm ci
npm run build
npm start
```

Do bản `0.2` không thay đổi cấu trúc bảng trong `server/data.db`, việc quay lại tag `v0.1` vẫn đọc được nguyên vẹn dữ liệu hiện có.
