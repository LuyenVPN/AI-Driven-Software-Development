# Cài đặt trước khi làm bài

Bài 1, 2, 4 chỉ cần Node để chạy thử (không bắt buộc). Bài 3 và Bài 5 cần đủ ba thứ: Node, Git, Antigravity.

## 1. Node 22 trở lên

1. Vào nodejs.org, tải bản **LTS** mới nhất (từ 22 trở lên) và cài với các tùy chọn mặc định.
2. Đóng hết cửa sổ terminal đang mở, mở lại, gõ: `node --version`. Phải thấy số bắt đầu bằng `v22` trở lên.

## 2. Git

1. Vào git-scm.com, tải bản cho hệ điều hành của bạn và cài với tùy chọn mặc định. Trên Windows, bản cài này kèm **Git Bash**: nên dùng Git Bash để gõ các lệnh trong bài.
2. Mở lại terminal, gõ `git --version`.
3. Khai báo tên và email (chỉ làm một lần):
   ```
   git config --global user.name "Họ và tên của bạn"
   git config --global user.email "email-cua-ban@example.com"
   ```

## 3. Antigravity (chỉ cần cho Bài 3 và Bài 5)

1. Tải và cài Antigravity từ trang chính thức của Antigravity theo hướng dẫn của giảng viên, rồi đăng nhập bằng tài khoản được hướng dẫn.
2. Mở Antigravity một lần để chắc mở được, mở được một thư mục bất kỳ (File, rồi Open Folder) và thấy panel Agent.

## 4. Kiểm tra cả máy bằng một lệnh

Mở terminal trong thư mục đã giải nén (thư mục chứa `kiem_moi_truong.js`) và chạy:

```
node kiem_moi_truong.js
```

Mọi dòng phải là `ĐẠT`. Dòng `HỎNG` có gợi ý cách sửa ngay bên dưới.

## 5. Mở terminal ở đâu?

- **Trong Antigravity:** menu Terminal, rồi New Terminal. Terminal tự mở ở thư mục bạn đang mở.
- **Git Bash (Windows):** vào thư mục cần làm trong File Explorer, bấm chuột phải vào chỗ trống, chọn "Open Git Bash here".
- **Mac / Linux:** mở Terminal rồi `cd` vào thư mục cần làm.

Không dùng Windows PowerShell cũ để chạy các lệnh có dấu `>` (ghi ra tệp), vì tệp có thể bị ghi sai mã hóa. Dùng Git Bash hoặc terminal trong Antigravity.

## 6. Giải nén gói bài

Tải `S04_BTVN_tai_nguyen.zip` về máy, bấm chuột phải, chọn Extract All (hoặc Giải nén). **Không** làm bài trực tiếp trong trình xem zip của Drive: ở đó chỉ xem được tên tệp, không chạy được.

## 7. Thông báo thường gặp, không phải lỗi

- `warning: in the working copy of '...', LF will be replaced by CRLF`: Git trên Windows báo về xuống dòng. Bỏ qua, không ảnh hưởng bài.
- `git diff --no-index` không in gì: hai tệp giống nhau.
