# Phiếu làm Bài tổng hợp (mức Giỏi): thêm tính năng "hạn của việc" cùng Antigravity

Bài này gộp những gì đã học ở Session 1 đến 4: agent làm việc thế nào và làm việc an toàn với nó, viết khung bốn phần, chia nhỏ việc và commit từng bước, kiểm chứng bằng bản lưu, bộ kiểm tra, diff và chạy thật, rồi quyết định Giữ / Sửa / Loại bỏ.

Khác Bài 5: lần này tính năng **lớn hơn một lệnh**, nên **bạn phải tự chia việc** thành ba bước, tự chọn cách giao cho từng bước, và tự tìm chỗ agent làm chưa tốt.

Thư mục làm việc: `bai6/todo-btvn`. Hợp đồng của tính năng: `HOP_DONG_V2.md` (đọc kỹ trước khi làm). Dùng Git Bash hoặc terminal trong Antigravity.

## Bản đồ tổng

| Chặng | Việc | Dùng agent? | Commit |
|---|---|---|---|
| 0 | Chuẩn bị, đọc hợp đồng | Không | `Điểm xuất phát` |
| 1 | Thiết kế: khung tổng, chia ba bước, chọn cách giao, đoán rủi ro | Không | `Thiết kế: hạn của việc` |
| 2 | Bước 1: `add ... --han` | Có | `Yêu cầu bước 1`, rồi `Bước 1: add có hạn` |
| 3 | Bước 2: `list` hiện hạn | Có | `Yêu cầu bước 2`, rồi `Bước 2: list hiện hạn` |
| 4 | Bước 3: lệnh `due` | Có | `Yêu cầu bước 3`, rồi `Bước 3: lệnh due` |
| 5 | Thử phá bản cuối | Không | (ghi vào tổng kết) |
| 6 | Tổng kết | Không | `Tổng kết` |

Lịch sử git cuối cùng có **9 commit** theo đúng thứ tự trên (1 + 1 + 3 × 2 + 1).

## Chặng 0. Chuẩn bị

- [ ] Chạy `node kiem_moi_truong.js` ở gốc gói: mọi dòng `ĐẠT`.
- [ ] Đọc `HOP_DONG.md` (bản cũ) rồi `HOP_DONG_V2.md` (bản mới). Ghi ra giấy ba điều **bản mới đòi mà bản cũ chưa có**.
- [ ] Trong `todo-btvn`:
  ```
  git init
  git add .
  git commit -m "Điểm xuất phát"
  node kiem_tra.js
  ```
- **Đạt khi:** `kiem_tra.js` báo `7/20` (chưa có tính năng nào; 7 tình huống đạt là bình thường).

## Chặng 1. Thiết kế (không dùng agent)

- [ ] Mở `THIET_KE.md` và điền cả bốn mục: khung tổng, bảng chia ba bước, cách giao từng bước, rủi ro đoán trước.
- [ ] Chạy `node kiem_khung.js THIET_KE.md 6 10` (kiểm khung tổng: 6 đến 10 gạch tiêu chí).
- [ ] Commit:
  ```
  git add THIET_KE.md
  git commit -m "Thiết kế: hạn của việc"
  ```
- **Đạt khi:** ba bước chia ra **đều chạy được và kiểm được ngay sau khi xong**, không bước nào để app ở trạng thái hỏng giữa chừng.

## Chặng 2, 3, 4. Mỗi bước là một vòng giống nhau (K = 1, 2, 3)

Với mỗi bước K, làm đúng 6 việc:

**a. Viết lời giao.** Mở `LOI_GIAO.md`, viết khung bốn phần của bước K (khung số K). Chạy `node kiem_khung.js LOI_GIAO.md 3 6 K`. Commit **trước khi giao**:
```
git add LOI_GIAO.md
git commit -m "Yêu cầu bước K"
```

**b. Lưu bản trước.** Đưa dữ liệu mẫu cũ vào rồi lưu kết quả `list`:
```
cp mau_du_lieu/todos_cu.json todos.json
node todo.js list > ../ban_luu_bK.txt
```
(PowerShell: `Copy-Item mau_du_lieu/todos_cu.json todos.json -Force`; nhưng dùng Git Bash cho lệnh có dấu `>`.)

**c. Giao cho Antigravity** theo cách bạn đã chọn trong `THIET_KE.md` cho bước K (chế độ, mức hỏi trước). Dán nguyên văn khung bước K. Đọc từng thay đổi rồi Accept hoặc Reject.

**d. Kiểm chứng bằng ba nguồn.** Không tin lời "đã xong".
```
node kiem_tra.js K
git status --short
git diff --stat
cp mau_du_lieu/todos_cu.json todos.json
node todo.js list > ../ban_sau_bK.txt
git diff --no-index ../ban_luu_bK.txt ../ban_sau_bK.txt
```
Rồi tự chạy thật 2 đến 3 lệnh của bước K (xem ví dụ trong `HOP_DONG_V2.md`). Hai bản `ban_luu` và `ban_sau` phải giống nhau: tính năng mới không được làm đổi cách app xử lý dữ liệu cũ.

**e. Quyết định.** Mỗi điều đáng chú ý ghi vào `NHAT_KY.md` với quyết định Giữ / Sửa / Loại bỏ.
- Agent sai: gửi **một câu sửa** (nêu lỗi và cách kiểm), rồi làm lại bước d. Ghi số lượt.
- Agent làm hỏng nặng hoặc đụng tệp ngoài phạm vi: quay lui với `git restore` (hoặc `git checkout -- <tệp>`), sửa lại **khung** rồi giao lại. Ghi số lần quay lui.
- Hết hạn mức Antigravity: ghi lý do, tự viết phần của bước K, vẫn làm đủ bước d và e.

**f. Commit kết quả.**
```
git add todo.js NHAT_KY.md
git commit -m "Bước K: <tên bước>"
```
(Tên bước: `add có hạn`, `list hiện hạn`, `lệnh due`.)

- **Đạt khi (mỗi bước):** `node kiem_tra.js K` không còn dòng `HỎNG`, và hai bản lưu giống nhau.

## Chặng 5. Thử phá bản cuối

- [ ] Tự nghĩ **ít nhất 2 tình huống ngoài bộ kiểm tra** mà hợp đồng có nói hoặc suy ra được. Chạy từng cái trên bản cuối, chép lệnh và kết quả vào mục "Thử phá" của `TONG_KET.md`.
- [ ] Mỗi tình huống bị lỗi: quyết định sửa (gửi thêm một lượt cho agent, commit riêng `Sửa: <điều gì>`) hoặc ghi rõ vì sao chấp nhận.
- Gợi ý nơi hay có kẽ hở: tên việc rỗng khi chỉ có `--han`; ngày đúng định dạng nhưng nằm ngoài lịch; dữ liệu có cả việc có hạn lẫn không hạn; `due` đúng vào ngày hôm nay.

## Chặng 6. Tổng kết

- [ ] Điền `TONG_KET.md` (số liệu ba bước, bài học, so sánh dự đoán rủi ro với thực tế).
- [ ] Dán kết quả `git log --oneline` và `node kiem_tra.js` (phải `20/20`) vào cuối tệp.
- [ ] Commit:
  ```
  git add TONG_KET.md
  git commit -m "Tổng kết"
  ```

## Nộp bài

Nộp link repo (nếu đã đẩy lên GitHub) hoặc nộp bốn tệp: `THIET_KE.md`, `LOI_GIAO.md`, `NHAT_KY.md`, `TONG_KET.md` (kết quả `git log --oneline` dán cuối `TONG_KET.md`).
