# Nhật ký giao việc

- **Agent:** Claude Code, mô hình Claude Opus 5.6 (không dùng Antigravity).
- **Cách giao:** người giao đưa toàn bộ đề bài trong một lời giao, kèm câu "hoàn thành bài tập và commit push lên git tương ứng". Agent tự chia việc theo sáu bước của đề. Người giao không duyệt riêng từng bước, kể cả kế hoạch giặt gấp. Cột "Kiểm bằng cách" là phép kiểm agent đã chạy.
- **Hội thoại:** các bước 1 đến 4 và 6 trong một hội thoại; bước 5 (review) do một agent mới, không thấy hội thoại trước.

| STT | Lời giao (chép hoặc tóm tắt) | Agent làm gì | Kiểm bằng cách | Nhận, sửa lại hay bỏ, vì sao | Commit |
|---|---|---|---|---|---|
| 1 | Hiểu app, chưa sửa. Tìm chỗ README nói khác code | Đọc toàn bộ mã, vẽ hai sơ đồ, liệt kê 7 chỗ README sai | Chạy bản gốc, đối chiếu 4 điều với màn hình và thư mục | Nhận. `npm install` tự đổi thứ tự dòng trong `package-lock.json`: bỏ, trả về bản gốc vì không liên quan | `4a57836` |
| 2 | Tái hiện phiếu lỗi #7 trên web, rồi viết test cho thấy trượt | Nhập phiếu 5 kg trên trình duyệt, chụp hai ảnh; viết 9 test theo bảng giá ở quầy | `npm test`: 6 qua, 3 trượt, đều ở đúng 5 kg | Nhận. Commit đầu bị ghi tên anh Tuấn do cấu hình git cũ trong repo: sửa lại tên tác giả trước khi đẩy | `4d3c437` |
| 3 | Sửa đúng nguyên nhân, ít thay đổi nhất, không sửa test | Đổi `>` thành `>=` ở `server.js` | `npm test`: 9/9; `git show` chỉ có một dòng mã đổi | Nhận. Chưa gộp công thức ở bước này để commit sửa lỗi chỉ chứa phần sửa lỗi | `92b00c0` |
| 4 | Lập kế hoạch giặt gấp, nêu cách giữ dữ liệu cũ, rồi làm | Kế hoạch: thêm cột mặc định 0, gộp công thức vào `src/pricing.js`, sao lưu trước. Sau đó viết mã và test | Test 23/23; so 20 phiếu cũ với bản dự phòng: 0 thay đổi; chạy thử bản cũ trên dữ liệu mới; nhập phiếu gấp trên web | Nhận. Không chọn cách ép kiểu `Boolean(express)`, vì chuỗi `"false"` sẽ thành phiếu gấp; thay bằng trả lỗi 400 | `fa7f0d3` |
| 5 | Agent mới: review thay đổi từ commit gốc, chỉ báo cáo | Báo 9 điểm, không có lỗi nghiêm trọng trong phần đã đổi | Agent review chạy lại test và quét mọi mức 0,1 kg từ 0,1 đến 100 | Sửa: test "tạm tính bằng số lưu" nhảy cóc nhiều mức cân, nay chạy đủ từng 0,1 kg tới 12 kg. Ghi vào mục rủi ro: máy chủ sập khi yêu cầu sai, kiểm số kg lỏng, lệch 1 đồng. Bỏ: đổi thứ tự phiếu gấp, vì yêu cầu không nói | `b10ebe6` |
| 6 | Viết tài liệu bàn giao, sửa README | Viết `handover.md`, nhật ký này và README | Đối chiếu từng lệnh, cổng, giá trong README với app đang chạy | Nhận | commit cuối |

## Kết quả review và quyết định

| Điểm review nêu | Có từ trước? | Quyết định |
|---|---|---|
| README sai, thiếu tài liệu | Có | Làm ở bước 6 |
| `phone` dạng mảng làm sập máy chủ | Có | Ghi nợ kỹ thuật |
| Mở `/assets` làm sập máy chủ | Có | Ghi nợ kỹ thuật |
| Phiếu 5 kg cũ vẫn sai giá | Có | Giữ nguyên theo yêu cầu, chờ cô Ba quyết |
| Lệch 1 đồng khi số kg lẻ hơn 0,1 | Không | Ghi rủi ro |
| Test so tạm tính yếu hơn tên gọi | Không | Sửa phần nhảy cóc; phần chưa có test giao diện ghi vào nợ |
| `express` không phải true/false thì trả 400 | Không | Giữ, có ghi trong tài liệu |
| Kiểm số kg lỏng | Có | Ghi nợ kỹ thuật |
| Nhãn GẤP hiện cả ở phiếu đã trả, không xếp lên đầu | Không | Giữ, ghi thành câu hỏi cho cô Ba |
