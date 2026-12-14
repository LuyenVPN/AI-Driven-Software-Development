# AGENTS.md: device-api

API mượn laptop, máy chiếu, micro của nhóm. Node 22, chỉ dùng module có sẵn của Node.

## Lệnh

- `npm start`: chạy API ở http://localhost:3000 (đổi cổng bằng biến `PORT`).
- `npm test`: chạy mọi tệp `test/*.test.js` bằng `node --test`.
- `npm run check`: lệnh kiểm đầy đủ của nhóm (test rồi kiểm tên); phải ra mã thoát 0 trước khi báo xong.
- `node scripts/check_names.js`: chỉ kiểm tên tệp, đường dẫn route, tên hàm xử lý route.
- `git status --short`: liệt kê tệp đã đổi để báo lại cho Nam.

## Cấu trúc thư mục

- `src/server.js`: tạo server và bảng `routes`; đường dẫn cố định đặt trước đường dẫn có `:code`.
- `src/routes/devices.js`: hàm xử lý route `onListDevices`, `onGetDevice`, `onBorrowDevice`, `onReturnDevice`.
- `src/lib/text.js`: hàm dùng chung `normalizeCode`, `compareCode`, `sameName`.
- `src/lib/reply.js`: `reply`, `replyError` (trả kết quả, trả lỗi) và `readBody` (đọc thân JSON).
- `src/store/device_store.js`: `readDevices`, `writeDevices`; biến `DEVICE_DATA` trỏ sang bản sao dữ liệu khi test.
- `data/devices.json`: sổ mượn thật của nhóm.
- `test/start_server.js`: `startServer` chép dữ liệu ra thư mục tạm rồi mở API ở cổng trống.
- `scripts/check_names.js`: luật kiểm tên chung của nhóm, `npm run check` gọi sau test.

## Quy ước code

- Tên tệp chữ thường, nối bằng dấu gạch dưới: `device_store.js`, `start_server.js`; tệp test: `devices.test.js`. Không viết `deviceStore.js` hay `device-store.js`.
- Đường dẫn route chữ thường, nối bằng dấu gạch ngang: `/devices/:code/borrow`; không viết hoa giữa chừng.
- Tên hàm xử lý route là `on` + việc, như `onListDevices`; viết trong `src/routes/devices.js`, khai báo trong bảng `routes` của `src/server.js`.
- Chuẩn hóa mã thiết bị dùng `normalizeCode`, xếp mã dùng `compareCode` (LT-2 trước LT-10); không viết hàm mới làm cùng việc.
- Trả kết quả bằng `reply` (dạng `{ "ok": true, "data": ... }`), trả lỗi bằng `replyError` (dạng `{ "ok": false, "code", "message" }`).
- Test gọi API qua `startServer()` để đọc, ghi trên bản sao dữ liệu.

## Không được làm

- Không sửa tay `data/devices.json`, không để code hay test ghi vào đó: đây là sổ mượn thật của nhóm.
- Không sửa `scripts/check_names.js` để lệnh kiểm qua: đây là luật chung, sai tên thì đổi tên.
- Không cài thêm gói npm (`npm install ...`): API chỉ dùng module có sẵn của Node theo `package.json`.
- Không `git add`, không `git commit`: Nam đọc diff rồi tự commit.
- Không dùng `npm run all`, `src/utils/`, `upperCode` trong tin nhắn cũ: commit 671b810 đã bỏ, thay bằng `npm test`, `src/lib/`, `normalizeCode`.
