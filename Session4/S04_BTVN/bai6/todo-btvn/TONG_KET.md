# Tổng kết

Họ tên: Đặng Văn Luyện
Lớp: ...

## 1. Số liệu

| Bước | Số lượt gửi cho agent | Số lần quay lui | Bộ kiểm tra lúc agent báo xong | Bộ kiểm tra sau xử lý | Tệp bị đổi ngoài `todo.js` |
|---|---|---|---|---|---|
| 1 | 1 | 0 | 10/10 | 10/10 | Không |
| 2 | 1 | 0 | 14/14 | 14/14 | Không |
| 3 | 1 | 0 | 20/20 | 20/20 | Không |

## 2. Thử phá bản cuối

Ít nhất 2 tình huống ngoài bộ kiểm tra. Mỗi tình huống: lệnh, kết quả, và quyết định.

| Tình huống | Lệnh đã chạy | Kết quả | Quyết định (Giữ, Sửa, Loại bỏ) và vì sao |
|---|---|---|---|
| Tên việc rỗng khi chỉ truyền `--han <ngày>` | `node todo.js add --han 2026-12-20` | In `Tên việc không được rỗng.` ra stderr, mã thoát 1, `todos.json` giữ nguyên | **Giữ** — đúng quy tắc `HOP_DONG.md` (tên việc không được rỗng) và không ghi dữ liệu hỏng |
| Ngày 29/02 của năm không nhuận (`2026-02-29`) | `node todo.js add "Kiểm tra 29/2" --han 2026-02-29` | In `Ngày hạn không hợp lệ: "2026-02-29". Định dạng đúng là YYYY-MM-DD.` ra stderr, mã thoát 1 | **Giữ** — `isValidDate` kiểm tra ngày lịch bằng `Date.UTC`, chặn đúng ngày không có thật |
| Đặt `--han` sai vị trí (không ở cuối lệnh) | `node todo.js add --han 2026-12-20 "Họp gấp"` | In `Tham số --han <YYYY-MM-DD> phải nằm ở cuối lệnh.` ra stderr, mã thoát 1 | **Giữ** — tuân thủ đúng `HOP_DONG_V2.md` ("`--han <ngày>` luôn nằm ở cuối lệnh") |
| Chạy `due` trên dữ liệu cũ không có trường `due` | Chép `mau_du_lieu/todos_cu.json` sang `todos.json`, chạy `node todo.js due` | In `Không có việc đến hạn.`, mã thoát 0, không sập | **Giữ** — tương thích hoàn toàn với dữ liệu cũ chưa có trường `due` |

## 3. Dự đoán so với thực tế

Quay lại mục 4 của `THIET_KE.md`. Với mỗi rủi ro bạn đoán: nó có xảy ra không, bạn thấy bằng lệnh nào. Rồi nêu **một rủi ro thực tế xảy ra mà bạn không đoán**.

| Rủi ro đã đoán | Có xảy ra không | Bằng chứng |
|---|---|---|
| Kiểm tra ngày cho qua ngày giả như `2026-02-30` | Không xảy ra | `node kiem_tra.js 1` đạt 10/10 và `node todo.js add "Kiểm tra 29/2" --han 2026-02-29` trả mã 1 với 1 dòng lỗi |
| Việc không `--han` vẫn lưu `due: null` hoặc in `(hạn undefined)` | Không xảy ra | `node kiem_tra.js 1` và `2` đạt, `git diff --no-index ../ban_luu_b2.txt ../ban_sau_b2.txt` không có khác biệt nào |
| Lệnh `due` dùng UTC `toISOString()` lệch ngày máy địa phương | Không xảy ra | Soi `git diff todo.js` thấy hàm `todayString()` dùng `getFullYear()/getMonth()/getDate()` địa phương; `node kiem_tra.js 3` đạt mục `due` không đưa ngày |
| Lệnh `due` xếp sai cùng hạn hoặc gắn nhầm `, quá hạn` cho việc đúng hạn | Không xảy ra | `node kiem_tra.js 3` đạt 20/20 và chạy thật `node todo.js due 2026-12-20` chỉ gắn `, quá hạn` cho hạn `2026-12-18`, không gắn cho `2026-12-20` |
| Agent sửa tệp ngoài `todo.js`, thêm hàm thừa hay log debug | Không xảy ra | `git status --short` ở cả 3 bước chỉ hiện duy nhất `M todo.js`, `git diff` gọn đúng phạm vi từng bước |

Rủi ro không đoán trước: Khi viết khung Bước 2 trong `LOI_GIAO.md`, gạch tiêu chí thứ 4 ghi lệnh `node kiem_tra.js 2` thay vì lệnh `node todo.js ...`, dẫn đến `node kiem_khung.js LOI_GIAO.md 3 6 2` báo `HỎNG` 1 mục và phải sửa lại thành tình huống kiểm chứng trực tiếp bằng `node todo.js list` trước khi commit.

## 4. Một lần "đã xong" nhưng chưa đúng

Ở Bước 2, ngay sau khi viết xong khung giao việc trong `LOI_GIAO.md`, em tưởng đã đủ 4 gạch tiêu chí và chuẩn bị commit `Yêu cầu bước 2`, nhưng khi chạy công cụ kiểm hình thức `node kiem_khung.js LOI_GIAO.md 3 6 2` thì phát hiện 1 gạch báo `HỎNG` vì ghi `node kiem_tra.js 2` thay vì một lệnh cụ thể `node todo.js ...` kèm kết quả mong đợi. Nếu bỏ qua bước tự kiểm bằng công cụ và chỉ đọc lướt bằng mắt thì sẽ không phát hiện ra lỗi hình thức này trước khi commit khung.

## 5. Nếu làm lại

1. Luôn kiểm tra mỗi gạch tiêu chí trong `LOI_GIAO.md` phải gắn với một lệnh `node todo.js ...` cụ thể trước khi chạy `kiem_khung.js`, để tránh phải sửa khung trước khi commit như ở Bước 2.
2. Ghi rõ ngay trong Ràng buộc của Bước 1 quy tắc xử lý trường hợp `--han` đặt sai vị trí và tên việc rỗng khi chỉ có `--han`, vì đây là các tình huống biên ngoài `kiem_tra.js` nhưng rất dễ phát sinh khi người dùng gõ thật.
3. Trên Windows PowerShell, luôn thiết lập `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8` và xuất tệp UTF-8 (hoặc chạy trong Git Bash) khi tạo `ban_luu` / `ban_sau`, tránh lỗi mã hóa tiếng Việt làm sai lệch kết quả `git diff --no-index`.

## 6. Kết quả cuối

Dán vào đây: kết quả `git log --oneline` và dòng cuối của `node kiem_tra.js` (phải `20/20`).

```text
be36f3b Bước 3: lệnh due
f02a769 Yêu cầu bước 3
9964658 Bước 2: list hiện hạn
d724cdb Yêu cầu bước 2
f5518aa Bước 1: add có hạn
faa05b7 Yêu cầu bước 1
82639aa Thiết kế: hạn của việc
3a0a0b4 Điểm xuất phát

20/20 tình huống đạt.
```
