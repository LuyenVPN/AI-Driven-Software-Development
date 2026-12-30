# Gói bài tập Session 11: TDD với agent

Cần Node.js 22.13 trở lên, Git và Antigravity IDE. Bạn không phải tự gõ code: giao cho agent, còn bạn đọc, chạy và quyết.

| Thư mục | Dùng cho |
|---|---|
| ex01/app đến ex06/app | Bài 01 đến Bài 06 |
| ex08/app, ex09/app | Bài 08, Bài 09 |
| ex10/app, ex11/app, ex12/app | Bài 10, 11, 12 |
| starter-booking-app | Bài 07, 15 (và 13 nếu chưa có dự án riêng, 14) |
| templates/ai-log.md | Mẫu nhật ký giao việc cho mọi bài |

## Chạy một dự án

Chép thư mục dự án (ví dụ ex01/app) vào repo của bạn, mở đúng thư mục đó trong Antigravity.

```text
npm test            (chạy test, không cần npm install, không đụng dữ liệu thật)
npm install         (chỉ cần khi mở web)
npm run server      (cửa sổ terminal 1)
npm run dev         (cửa sổ terminal 2, web ở http://localhost:5190)
```

Chỉ chạy một dự án tại một thời điểm. Muốn dữ liệu về ban đầu: tắt server, xóa tệp server/data.db, chạy lại.

## Git khi làm TDD

- Commit bản nhận được trước khi giao việc đầu tiên.
- Ở bước đỏ, commit riêng tệp test. Nhờ vậy `git diff -- tests` cho thấy ngay nếu đáp án bị đổi sau đó.
- `git diff` và `git diff --stat` không hiện tệp mới chưa theo dõi. Dùng `git status` để thấy tệp test mới.
- Lưu đầu ra test vào `evidence/`, ví dụ nhờ agent chạy `npm test` và ghi ra tệp, hoặc chụp màn hình terminal.

Không đưa khóa API, mật khẩu hay dữ liệu thật của người khác lên GitHub.
