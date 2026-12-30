# Cài đặt trước khi làm bài

| Bài | Cần |
|---|---|
| 1, 2 | Node 22 |
| 3, 7 | Node 22, Git, Antigravity IDE (giao agent viết code; hết lượt thì tự viết) |
| 4, 5 | Node 22, Git, Python 3.10 trở lên |
| 6, 8 | Node 22, Git |

## 1. Node 22 trở lên

Tải bản LTS (từ 22 trở lên) ở nodejs.org, cài mặc định. Mở lại terminal, gõ `node --version`: phải thấy `v22` trở lên.

## 2. Git

Tải ở git-scm.com, cài mặc định. Trên Windows bản cài kèm **Git Bash**: nên gõ lệnh của bài trong Git Bash. Khai báo tên và email một lần:

```
git config --global user.name "Họ và tên của bạn"
git config --global user.email "email-cua-ban@example.com"
```

## 3. Python 3.10 trở lên (Bài 4, 5)

Tải ở python.org. Trên Windows tích "Add python.exe to PATH" khi cài. Mở lại terminal, gõ `python --version`.

## 4. Antigravity IDE (Bài 3, 7)

Cài và đăng nhập bằng tài khoản của chính bạn theo hướng dẫn của giảng viên. Không chép khóa, mật khẩu, email đăng nhập vào repo hay bài nộp.

## 5. Kiểm cả máy bằng một lệnh

Đứng trong thư mục `session-12-homework` (thư mục chứa `check-environment.js`):

```
node check-environment.js
```

Mọi dòng cần cho bài bạn làm phải là `ĐẠT`. Dòng `HỎNG` có gợi ý ngay bên dưới.

## 6. Giải nén

Tải zip về máy, bấm chuột phải, chọn Extract All. Không làm trong trình xem zip của Drive (ở đó không chạy được tệp). Nên giải nén vào đường dẫn ngắn, ví dụ `D:\aidd-s12-hw`.

## 7. Thông báo thường gặp, không phải lỗi

- `warning: in the working copy of '...', LF will be replaced by CRLF`: Git trên Windows báo về xuống dòng, bỏ qua.
- Lệnh `git diff --staged --stat -- test/` không in gì: không có tệp nào trong `test/` bị đổi. Ở điểm dừng đây là điều bạn muốn thấy.
