# Thiết kế: thêm "hạn của việc" cho app Todo

Họ tên: Đặng Văn Luyện
Lớp: ...

Đọc `HOP_DONG_V2.md` trước. Điền cả bốn mục. Mục 1 và 2 viết **trước khi giao bất cứ việc gì** cho agent.

## 1. Khung tổng cho cả tính năng

Khung này nói về tính năng nhìn từ xa (chưa tách bước). Tiêu chí hoàn thành 6 đến 10 gạch, mỗi gạch là một lệnh cộng kết quả mong đợi, phải có cả dữ liệu cũ và các trường hợp lỗi.

```text
Mục tiêu: Thêm tính năng "hạn của việc" cho app Todo theo HOP_DONG_V2.md, gồm hỗ trợ `--han <YYYY-MM-DD>` cho lệnh `add`, hiển thị hạn trong `list`, và thêm lệnh `due [<YYYY-MM-DD>]`.

Bối cảnh: App Todo chạy bằng Node 22 trong terminal. Tệp chính là `todo.js` ở thư mục gốc, đang có ba lệnh `add`, `list`, `done`. Dữ liệu lưu trong `todos.json` cùng thư mục (`{ nextId, tasks: [{ id, title, done }] }`). Dữ liệu cũ trong `mau_du_lieu/todos_cu.json` không có trường `due`.

Ràng buộc: Chỉ sửa `todo.js`. Không cài gói npm. Không đổi cấu trúc lưu trữ cơ bản của `todos.json`; việc không có `--han` không được có trường `due`. Dữ liệu cũ và ba lệnh cũ `add`, `list`, `done` phải hoạt động y như trước. Ngày luôn theo dạng `YYYY-MM-DD` và phải có thật trên lịch. Khi có lỗi thì in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên dữ liệu. Lệnh `due` chỉ đọc, không ghi dữ liệu.

Tiêu chí hoàn thành:
- Thêm việc có hạn: `node todo.js add "Đặt phòng họp" --han 2026-12-20` in `Đã thêm #1: Đặt phòng họp (hạn 2026-12-20)` và lưu `due: "2026-12-20"` trong `todos.json`.
- Thêm việc không hạn: `node todo.js add "Gửi lịch demo"` in `Đã thêm #2: Gửi lịch demo` và đối tượng trong `todos.json` không có trường `due`.
- Lỗi ngày/tham số ở `add`: `node todo.js add A --han 20-12-2026`, `node todo.js add A --han 2026-02-30`, và `node todo.js add A --han` đều in đúng một dòng lý do ra stderr, thoát mã 1 và giữ nguyên `todos.json`.
- Hiển thị `list` hỗn hợp: có việc #1 có hạn `2026-12-20` và việc #2 không hạn, `node todo.js list` in `#1 [ ] A (hạn 2026-12-20)` và `#2 [ ] B`; khi xong việc #1 thì in `#1 [x] A (hạn 2026-12-20)`.
- Tương thích dữ liệu cũ: chép `mau_du_lieu/todos_cu.json` sang `todos.json` rồi chạy `node todo.js list` in đúng 3 dòng cũ, không sập và không thêm chữ `(hạn ...)`.
- Lọc và xếp ở `due`: `node todo.js due 2026-12-20` chỉ in các việc chưa xong có hạn <= `2026-12-20`, xếp theo hạn tăng dần (cùng hạn thì số nhỏ trước), gắn `, quá hạn` cho việc có hạn < `2026-12-20`, bỏ qua việc đã xong và việc không hạn.
- Không có việc đến hạn hoặc mặc định hôm nay: `node todo.js due 2026-12-01` khi không có việc khớp in `Không có việc đến hạn.` (mã 0); `node todo.js due` không truyền ngày dùng ngày hôm nay của máy.
- Lỗi ngày và chỉ đọc ở `due`: `node todo.js due 2026-13-40` và `node todo.js due abc` in đúng một dòng lý do, thoát mã 1; chạy `node todo.js due 2026-12-31` không làm đổi nội dung `todos.json`.
```

## 2. Chia thành ba bước

Mỗi bước phải: (a) làm xong thì app **vẫn chạy được** và kiểm được ngay, (b) nhỏ đủ để đọc hết diff trong vài phút, (c) có lệnh kiểm riêng. Bước sau dựa trên bước trước.

| Bước | Việc làm | Lệnh kiểm (nêu kết quả mong đợi) | Vì sao đặt ở thứ tự này |
|---|---|---|---|
| 1 | Mở rộng `add` hỗ trợ `--han <YYYY-MM-DD>` ở cuối lệnh, kiểm tra ngày hợp lệ trên lịch và lưu trường `due` vào `todos.json` | `node kiem_tra.js 1` đạt 10/10; `node todo.js add "A" --han 2026-12-20` in `Đã thêm #1: A (hạn 2026-12-20)` | Tạo và kiểm soát dữ liệu `due` trước; dừng ở đây app vẫn chạy bình thường, dữ liệu cũ không đổi |
| 2 | Cập nhật `list` để hiển thị `(hạn <ngày>)` cho việc có `due`, giữ nguyên việc không có `due` và dữ liệu cũ | `node kiem_tra.js 2` đạt 14/14; `node todo.js list` trên `todos_cu.json` khớp hệt `ban_luu_b2.txt` | Đã có trường `due` từ Bước 1 nên có thể hiển thị và kiểm chứng ngay trên cả việc mới và cũ |
| 3 | Thêm lệnh `due [<YYYY-MM-DD>]` lọc việc chưa xong có hạn <= ngày đích, sắp xếp, đánh dấu quá hạn, chỉ đọc | `node kiem_tra.js 3` đạt 20/20; `node todo.js due 2026-12-20` in đúng thứ tự và gắn `, quá hạn` | Phụ thuộc dữ liệu `due` (Bước 1) và định dạng hiển thị (Bước 2); tách riêng phần logic nhiều nhánh ra cuối để dễ soi diff |

## 3. Cách giao cho Antigravity cho từng bước

Với mỗi bước chọn **chế độ** (Fast hay Planning) và **mức hỏi trước** (xin duyệt từng lệnh, duyệt từng thay đổi tệp), kèm lý do ngắn. Bước nào dễ lệch hơn thì cần duyệt kỹ hơn.

| Bước | Chế độ | Mức hỏi trước | Lý do |
|---|---|---|---|
| 1 | Fast | Bật hỏi trước cho cả chạy lệnh terminal và sửa tệp | Phạm vi gọn trong hàm `add` và kiểm tra ngày, khung đã rõ ràng; bật hỏi trước để soi kỹ việc kiểm tra ngày lịch (như `2026-02-30`) |
| 2 | Fast | Bật hỏi trước cho cả chạy lệnh terminal và sửa tệp | Chỉ sửa vài dòng định dạng trong `list`, dùng Fast cho nhanh gọn nhưng vẫn duyệt từng thay đổi để tránh làm đổi output của dữ liệu cũ |
| 3 | Fast (kèm kiểm diff kỹ từng dòng) | Bật hỏi trước cho cả chạy lệnh terminal và sửa tệp | Khung bước 3 đã quy định rõ toàn bộ nhánh lọc, sắp xếp, quá hạn, ngày hôm nay và chỉ đọc nên không cần Planning, nhưng cần duyệt kỹ từng thay đổi và chạy đủ test vì logic nhiều nhánh |

## 4. Rủi ro đoán trước

Ghi **ít nhất 4 chỗ** bạn đoán agent dễ làm sai hoặc làm thừa trong tính năng này, và cách bạn sẽ phát hiện từng chỗ (lệnh nào, thấy gì). Cuối bài, bạn so với thực tế ở `TONG_KET.md`.

| Chỗ dễ sai | Vì sao tôi đoán vậy | Cách phát hiện (lệnh và kết quả) |
|---|---|---|
| Kiểm tra ngày chỉ dùng regex hoặc `new Date(str)` nên cho qua ngày giả như `2026-02-30` | Trong JavaScript `new Date('2026-02-30')` tự tràn sang tháng 3 thay vì trả về `Invalid Date` | Chạy `node todo.js add A --han 2026-02-30` (hoặc `node kiem_tra.js 1`): phải báo lỗi 1 dòng, mã thoát 1 và giữ nguyên `todos.json` |
| Việc không có `--han` vẫn bị lưu `due: null` hoặc `due: undefined` hoặc in `(hạn undefined)` khi `list` | Agent dễ khởi tạo sẵn `{ id, title, done, due: null }` cho mọi việc | Chạy `node kiem_tra.js 1` và `node todo.js list` trên `mau_du_lieu/todos_cu.json`, so `git diff --no-index ../ban_luu_bK.txt ../ban_sau_bK.txt` phải không khác dòng nào |
| Lệnh `due` không truyền ngày dùng `toISOString().slice(0, 10)` (UTC) làm lệch ngày so với giờ máy địa phương | Thói quen phổ biến trong JS dùng `toISOString()`, có thể lệch ngày ở múi giờ UTC+7 | Soi trực tiếp hàm lấy ngày hôm nay trong `git diff todo.js` và chạy `node kiem_tra.js 3` (tình huống `due` không đưa ngày) |
| Lệnh `due` sắp xếp sai khi cùng hạn hoặc đánh dấu nhầm `, quá hạn` cho việc đúng hạn (`t.due === targetDate`) | Nhầm dấu `<` với `<=` khi gán nhãn quá hạn, hoặc quên tie-break theo `id` tăng dần | Chạy `node kiem_tra.js 3` và chạy thật `node todo.js due 2026-12-20` kiểm tra việc hạn `2026-12-18` xếp theo `#1` trước `#4` có `, quá hạn`, còn hạn `2026-12-20` không có `, quá hạn` |
| Agent tự thêm tệp ngoài `todo.js` (như `README.md`), hàm thừa hoặc dòng log debug | Lỗi kinh điển đã gặp ở Bài 4 khi agent muốn "làm thêm cho chu đáo" | Chạy `git status --short` và `git diff --stat`: chỉ được phép có `M todo.js` |
