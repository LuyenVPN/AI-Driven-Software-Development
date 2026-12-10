# Phiếu làm Bài 5: một vòng đầy đủ cho lệnh `rename`

Bài này là bản "tự làm cả vòng" của những gì bạn đã làm ở Bài 2 và Bài 3, nhưng với lệnh mới `rename`. Mỗi chặng có ba dòng: **Làm gì**, **Gõ gì**, **Đạt khi**. Làm xong chặng nào thì đánh dấu `[x]`.

Thư mục làm việc: `bai5/todo-btvn` (mở terminal ngay trong thư mục này).

## Chặng 1. Điểm xuất phát

- [ ] **Làm gì:** biến thư mục thành repo git và lưu trạng thái ban đầu.
- **Gõ gì:**
  ```
  git init
  git add .
  git commit -m "Điểm xuất phát"
  ```
- **Đạt khi:** `git log --oneline` hiện đúng 1 dòng `Điểm xuất phát`.

## Chặng 2. Viết khung yêu cầu

- [ ] **Làm gì:** mở `YEU_CAU.md`, đọc đề lệnh `rename` ở đầu tệp, viết khung bốn phần vào khối `text`.
- **Gõ gì:** viết xong thì chạy `node kiem_khung.js YEU_CAU.md 5 7`. Có thể xem `../VI_DU_NHAT_KY.md` và ví dụ khung ở `bai1/VI_DU_KHUNG_TOT.md` trước khi viết.
- **Đạt khi:** bốn nhãn đủ, Tiêu chí hoàn thành 5 đến 7 gạch, mỗi gạch là lệnh cộng kết quả mong đợi.

## Chặng 3. Commit khung trước khi giao

- [ ] **Làm gì:** lưu khung vào git. Phải làm **trước** khi giao cho agent.
- **Gõ gì:**
  ```
  git add YEU_CAU.md
  git commit -m "Yêu cầu: lệnh rename"
  ```
- **Đạt khi:** `git log --oneline` có 2 dòng, dòng mới nhất là `Yêu cầu: lệnh rename`.

## Chặng 4. Lưu bản trước

- [ ] **Làm gì:** tạo vài việc rồi lưu kết quả `list` ra tệp để so sánh sau.
- **Gõ gì:**
  ```
  node todo.js add "Đặt phòng họp"
  node todo.js add "Gửi lịch demo"
  node todo.js done 1
  node todo.js list > ../ban_luu.txt
  ```
- **Đạt khi:** tệp `ban_luu.txt` nằm ngoài thư mục `todo-btvn` và có 2 dòng: `#1 [x] Đặt phòng họp` và `#2 [ ] Gửi lịch demo`.

## Chặng 5. Giao cho Antigravity

- [ ] **Làm gì:** mở thư mục `todo-btvn` bằng Antigravity. Ở Settings, đặt chạy lệnh terminal và thay đổi tệp ở mức hỏi trước (không để Auto hay Turbo). Trong panel Agent chọn **Fast**. Dán nguyên văn khung từ `YEU_CAU.md`. Đọc từng thay đổi rồi bấm **Accept** hoặc **Reject**.
- **Gõ gì:** không gõ lệnh ở terminal của bạn trong chặng này.
- **Đạt khi:** agent báo xong và bạn đã quyết định từng thay đổi. Chưa tin lời agent, sang chặng 6. (Tên mục có thể khác theo phiên bản Antigravity; hỏi giảng viên nếu không thấy.)

## Chặng 6. Kiểm chứng bằng ba nguồn

- [ ] **Làm gì:** kiểm bản agent giao, không dựa vào lời agent.
- **Gõ gì:**
  ```
  node kiem_tra.js
  git status --short
  git diff --stat
  node todo.js rename 2 "Gửi lịch demo cho khách"
  node todo.js list > ../ban_sau.txt
  git diff --no-index ../ban_luu.txt ../ban_sau.txt
  ```
- **Đạt khi:** bạn đã ghi lại kết quả cả ba nguồn: bộ kiểm tra (đạt mấy trên 9), diff (agent đã đụng tệp nào), chạy thật (`rename` in gì, `list` đổi ra sao). Lệnh `git diff --no-index` ở cuối chỉ nên cho thấy đúng dòng của việc #2 đổi tên.

## Chặng 7. Quyết định và commit

- [ ] **Làm gì:** với mỗi điều đáng chú ý (tệp thừa, dòng in thừa, hàm thừa, lỗi, hoặc "không thấy chỗ hỏng") chọn Giữ, Sửa hoặc Loại bỏ. Điền `NHAT_KY.md`. Chỉ commit những gì bạn quyết định Giữ.
- **Gõ gì:**
  ```
  git add todo.js NHAT_KY.md
  git commit -m "Thêm lệnh rename"
  ```
  (Nếu có tệp khác bạn quyết định Giữ, thêm tên tệp đó vào lệnh `git add`.)
- **Đạt khi:** `node kiem_tra.js` đạt 9/9 và `git log --oneline` có 3 dòng theo thứ tự: `Điểm xuất phát`, `Yêu cầu: lệnh rename`, `Thêm lệnh rename`.

## Nếu agent làm sai

Gửi thêm cho agent **một câu sửa** nêu rõ lỗi và cách kiểm, rồi làm lại chặng 6. Ghi số lượt gửi vào nhật ký. Nếu bản agent hỏng nặng, `git restore todo.js` đưa `todo.js` về lúc commit gần nhất.

## Nếu hết hạn mức Antigravity

Ghi lý do vào nhật ký, tự thêm hàm `rename` vào `todo.js` theo mẫu hàm `done`, rồi làm đủ chặng 6 và 7.
