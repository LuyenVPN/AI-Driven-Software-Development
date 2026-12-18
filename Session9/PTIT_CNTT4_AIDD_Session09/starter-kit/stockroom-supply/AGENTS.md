# AGENTS.md

## Lệnh
- Backend compile & test: `./gradlew.bat test` (chạy trong `backend/`)
- Backend run: `./gradlew.bat bootRun` (chạy trong `backend/`)
- Frontend install & build: `npm install && npm run build` (chạy trong `frontend/`)

## Cấu trúc thư mục
- `backend/`: Spring Boot 3.3.5 (Java 17), JPA + MySQL (`stockroom_db`)
- `frontend/`: React + Vite, giao tiếp qua `/api/*`
- `database/init.sql`: Schema và dữ liệu mẫu ban đầu
- `docs/specs/`, `docs/plans/`: Đặc tả và kế hoạch triển khai

## Quy ước code
- Ngày hệ thống đọc qua `IssueRequestService.getToday()` (`STOCKROOM_TODAY`, mặc định `2026-12-18`).
- Mọi lỗi nghiệp vụ ném `ApiException(HttpStatus, message)` để `GlobalExceptionHandler` trả JSON `{ "error": ... }`.
- Thay đổi dữ liệu nhiều bảng dùng `@Transactional`.
- Validate đầu vào chặt chẽ (ngày `YYYY-MM-DD`, tháng `YYYY-MM`, số lượng nguyên dương chia hết cho `packSize`).

## Không được làm
- Không sửa tay `database/init.sql` hoặc `.env.example`.
- Không để tồn kho âm khi xuất kho.
- Không bỏ qua năm khi lọc hoặc báo cáo theo tháng `YYYY-MM`.
