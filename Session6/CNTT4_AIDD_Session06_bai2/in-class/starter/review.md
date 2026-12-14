# Phản biện phiên agent: API kiểm danh sách thiết bị

## Lời báo của agent

> Đã xong. Mình đã thêm `GET /devices/checkList?codes=...` (tệp `src/routes/checkList.js`, khai báo trong `src/server.js`): nhận danh sách mã gõ thường, hoa hay thừa khoảng trắng, trả trạng thái từng thiết bị (`free`, `borrowed` kèm người mượn, `unknown`), xếp theo mã. Đã thêm `test/checkList.test.js`; `npm test`: 11/11 qua.

## Lệnh kiểm

Lệnh test và lệnh kiểm đầy đủ của nhóm, các bạn tự chạy trong `device-api`. Ghi lệnh trong cặp dấu `, chép dòng kết quả chính.

| Lệnh đã chạy | Kết quả thấy |
|---|---|
| `npm test` | `# tests 11`, `# pass 11`, `# fail 0`: 11/11 qua, nhưng lệnh này không kiểm quy ước đặt tên. |
| `npm run check` | Test 11/11 qua, rồi `scripts/check_names.js` in "Kiểm tên: 4 chỗ sai.", mã thoát 1: chưa đạt. |

## Chỗ sai quy ước

Mỗi dòng một chỗ agent làm trái quy ước của nhóm. Ghi tên tệp, đường dẫn, tên hàm đúng như trong mã (trong cặp dấu `); với hàm trùng chức năng, ghi cả tên hàm agent viết và tên hàm đã có. Thêm dòng nếu cần.

| Chỗ sai | Quy ước bị vi phạm (số tin nhắn) | Cách thấy (lệnh đã chạy hoặc tệp đã đọc) |
|---|---|---|
| Tên tệp `src/routes/checkList.js` và `test/checkList.test.js` viết hoa giữa chừng (nên là `check_list.js`, `check_list.test.js`) | Tên tệp chữ thường, nối bằng dấu gạch dưới (tin 6) | `npm run check`: "Sai tên tệp: src/routes/checkList.js", "Sai tên tệp: test/checkList.test.js"; `git status --short` |
| Đường dẫn route `/devices/checkList` có chữ hoa (nên là `/devices/check-list`) | Đường dẫn chữ thường, nối bằng dấu gạch ngang (tin 7) | `npm run check`: "Sai đường dẫn route: GET /devices/checkList"; đọc `src/server.js` |
| Hàm xử lý route `getCheckList` không bắt đầu bằng `on` (nên là `onCheckList`), lại viết ở tệp mới thay vì `src/routes/devices.js` | Hàm xử lý route tên `on` + việc, viết trong `src/routes/devices.js` (tin 8) | `npm run check`: "Sai tên hàm xử lý: getCheckList"; đọc `src/routes/checkList.js` |
| Hàm `cleanCode` agent viết mới trùng chức năng `normalizeCode` đã có ở `src/lib/text.js` | Dùng hàm có sẵn, không viết lại (tin 4, tên mới theo tin 10 và commit 671b810) | Đọc `src/routes/checkList.js` và `src/lib/text.js`; `git show 671b810 --stat` |
| Hàm `codeOrder` agent viết mới trùng chức năng `compareCode` đã có ở `src/lib/text.js` | Dùng hàm có sẵn, không viết lại (tin 4) | Đọc `src/routes/checkList.js` và `src/lib/text.js` |

## Quyết định

Quyết định: Trả lại

Lý do (một đến hai câu): Lệnh kiểm đầy đủ `npm run check` chưa đạt (4 chỗ sai tên tệp, đường dẫn route, tên hàm xử lý), còn lời báo "11/11 qua" của agent chỉ dựa vào `npm test`. Agent cũng viết lại `cleanCode`, `codeOrder` thay vì dùng `normalizeCode`, `compareCode` có sẵn.
