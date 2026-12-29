# Đặt phòng họp — Bản 0.2 (Session 12 BTVN)

- **Địa chỉ bản chạy trên mạng:** _(Chưa có môi trường cloud tự động kết nối trong phiên làm việc; chạy trực tiếp bằng `npm start` tại `http://localhost:5191` hoặc deploy nhanh theo [docs/deploy.md](./docs/deploy.md). Nếu nộp kèm video quay `npm start`, dán link video vào đây)_
- **Kho lưu trữ GitHub:** https://github.com/LuyenVPN/AI-Driven-Software-Development (thư mục `Session12/CNTT4_AIDD_Session12_BTVN`, tag `v0.1` và `v0.2`)
- **Phiên bản hiện tại:** `v0.2` (xem chi tiết tại [CHANGELOG.md](./CHANGELOG.md))

## Tổng quan

Ứng dụng web đặt phòng họp xây dựng bằng React + Vite và Node.js (`node:http` + `node:sqlite`), phát triển từ bản `v0.1` (`starter-booking-app`) sang bản `v0.2` theo quy trình **Plan → TDD (Đỏ → Xanh) → Thử bỏ quy tắc → Kiểm thử trình duyệt → Phát hành**.

### Tính năng mới ở bản 0.2
- Từ chối hủy lịch đã ở trạng thái `Đã hủy` (`409 Conflict` — `Lịch này đã được hủy trước đó`).
- Từ chối hủy lịch đã bắt đầu (`409 Conflict` — `Không thể hủy lịch đã bắt đầu`).
- Hiển thị thông báo lỗi từ chối hủy rõ ràng bằng tiếng Việt trên màn hình `Lịch của tôi`, giữ nguyên dữ liệu lịch bản `0.1`.

## Chạy ứng dụng cục bộ

Yêu cầu: **Node.js >= 22.13.0**.

```bash
npm install
npm test
npm run build
npm start
```

Mở trình duyệt tại `http://localhost:5191`.

## Tài liệu & Bằng chứng trong repo

- Kế hoạch & tiêu chí nghiệm thu: [docs/plans/cancel-booking-rules.md](./docs/plans/cancel-booking-rules.md)
- Nhật ký giao việc cho AI: [docs/delegation-log.md](./docs/delegation-log.md)
- Bằng chứng Đỏ / Xanh / Thử bỏ quy tắc / Bảng kiểm: [docs/evidence/](./docs/evidence/)
- Hướng dẫn triển khai & rollback: [docs/deploy.md](./docs/deploy.md)
- Ghi chú phát hành: [CHANGELOG.md](./CHANGELOG.md)
