# Spec: lệnh in người chưa nộp quỹ tháng

Ngày: 17/12/2026 · Người viết: agent (Antigravity, sau buổi hỏi đáp) · Người duyệt: Nam (đã soát, sửa theo nhật ký brainstorm và `data/`) · Trạng thái: đã duyệt
Yêu cầu gốc của chị Linh: "Cuối tháng chị phải dò sổ xem ai chưa nộp quỹ. Thêm lệnh in ra ai chưa nộp quỹ tháng."

## User story
Là người giữ quỹ của nhóm, mình muốn in danh sách người chưa nộp đủ quỹ của một tháng, kèm số còn thiếu, để nhắn nhắc riêng từng người trước ngày 05 tháng sau.

## Cách tính đã chốt (nhật ký brainstorm)
- Chỉ đọc `data/ledger.json`, `data/members.json`; không ghi gì vào `data/` (quyết định 1).
- Chỉ xét thành viên `active: true` lúc chạy lệnh, theo thứ tự trong `data/members.json`; người đã rời nhóm (An) không bị in (quyết định 4).
- Phần đã nộp của một người trong tháng: cộng mọi khoản số dương của tháng có tên trùng (so bằng `samePerson`, nên `"bình "` là Bình); khoản chi (số âm) không tính (quyết định 3).
- Còn thiếu = `MONTHLY_DUES` (100.000 đ) trừ phần đã nộp; người nộp đủ hoặc nộp dư không bị in; tiền nộp dư không chuyển sang tháng sau (quyết định 2, lượt 13).
- Dạng in: dòng đầu `Tháng <MM/YYYY>: <số người> người chưa nộp đủ (mức 100.000 đ)`, rồi mỗi người một dòng `- <tên>: còn thiếu <số tiền>`; tên in như trong `data/members.json`, tiền in bằng `vnd`, tháng bằng `monthLabel` (quyết định 6).
- Ai cũng nộp đủ: in `Tháng <MM/YYYY>: mọi người đã nộp đủ.` (quyết định 6). Tháng chưa có khoản nộp nào (không có khoản số dương): in `Tháng <MM/YYYY> chưa có khoản nộp nào trong sổ quỹ.` (quyết định 8). Cả hai mã thoát 0.
- Thiếu tháng hoặc tháng sai dạng: báo lỗi bằng `console.error` như lệnh `total` (câu cách dùng đổi `total` thành `unpaid`), mã thoát 1 (quyết định 7).

## Tiêu chí chấp nhận
Chạy ở thư mục `group-fund`, dữ liệu là `data/ledger.json` và `data/members.json` hiện có. Mỗi tiêu chí: lệnh → kết quả in ra đúng từng chữ → mã thoát.
1. Tháng có người còn thiếu (An đã rời nhóm nên không in; Bình nộp hai lần `"bình "` 50.000 đ và `"Bình"` 50.000 đ là đủ; Linh nộp dư): `node src/app.js unpaid 2026-11` → in `Tháng 11/2026: 2 người chưa nộp đủ (mức 100.000 đ)`, `- Nam: còn thiếu 100.000 đ`, `- Hà: còn thiếu 50.000 đ` → mã thoát 0.
2. Tháng mọi người đang trong nhóm đã nộp đủ (khoản chi 80.000 đ của Linh không trừ vào phần đã nộp): `node src/app.js unpaid 2026-10` → in `Tháng 10/2026: mọi người đã nộp đủ.` → mã thoát 0.
3. Tháng chưa có khoản nộp nào trong sổ: `node src/app.js unpaid 2026-12` → in `Tháng 12/2026 chưa có khoản nộp nào trong sổ quỹ.` → mã thoát 0.
4. Tháng gõ sai dạng: `node src/app.js unpaid 2026-13` → in (stderr) `Tháng không hợp lệ: 2026-13 (cần dạng YYYY-MM, ví dụ 2026-11)` → mã thoát 1.
5. Thiếu tháng: `node src/app.js unpaid` → in (stderr) `Cách dùng: node src/app.js unpaid <YYYY-MM>` → mã thoát 1.
6. Không ảnh hưởng phần cũ: `npm test` qua hết (`# fail 0`) → mã thoát 0; `node src/app.js total 2026-11` in `Tháng 11/2026: thu 300.000 đ, chi 120.000 đ (5 khoản)` như trước → mã thoát 0.
7. Lệnh chỉ đọc sổ: sau khi chạy các lệnh trên, `git status --short data/` không in gì → mã thoát 0.

## Ngoài phạm vi
- Gửi tin nhắn nhắc (chị Linh tự nhắn).
- Ghi hay sửa sổ quỹ (`data/`), kể cả khi chạy thử.
- Chuyển tiền nộp dư sang tháng sau (Linh nộp dư 50.000 đ tháng 11 không bù cho tháng 12).
- Tính theo ngày vào, ngày rời nhóm (chỉ xét `active` lúc chạy lệnh).
- Giao diện web.

## Ràng buộc (từ AGENTS.md)
CommonJS; lệnh mới tính trong tệp riêng ở `src/`, `src/app.js` chỉ nối lệnh; dùng `parseMonth`, `monthLabel`, `vnd`, `samePerson` có sẵn; lỗi in bằng `console.error`, mã thoát 1; không sửa `data/`; không cài thêm gói npm.

## Các cách đã cân nhắc
- Chọn: lệnh riêng `unpaid` in ra màn hình. Nhỏ nhất, đúng việc nhắn nhắc.
- Bỏ: thêm vào lệnh `total`. Báo cáo thu chi dài thêm mà vẫn phải chọn tháng.
- Bỏ: tự gửi tin nhắn nhắc. Cần tài khoản nhắn tin, chị Linh không cần.

## Để người làm tự chọn
Tên hàm, tên tệp mới trong `src/`.
