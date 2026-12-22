## Lệnh
- `npm test`
- `node scripts/try.js books`
- `node scripts/try.js borrow S03 BD05`
- `node scripts/try.js return PM004`
- `node scripts/try.js overdue`
- `node scripts/try.js search mang`

## Cấu trúc thư mục
- `src/app.js`: nhận lệnh và tạo kết quả.
- `src/store.js`: đọc ghi dữ liệu JSON.
- `src/dates.js`: ngày hôm nay và tính ngày.
- `data/`: dữ liệu thật, không sửa tay.
- `docs/contract.md`: hợp đồng cố định.
- `docs/specs/library.md`: spec đã duyệt.
- `docs/plans/library.md`: plan thực hiện.

## Quy ước code
- Đọc ghi dữ liệu chỉ qua `readData`, `writeData`.
- Hôm nay chỉ lấy qua `today()`.
- Câu in ra và mã thoát phải đúng `docs/contract.md` cùng spec.
- Mã sách, mã bạn đọc, mã phiếu nhập không phân biệt hoa thường; câu in dùng mã trong dữ liệu.
- `console.log` chỉ dùng cho thành công, `console.error` chỉ dùng cho lỗi.
- Giữ Node.js CommonJS, không thêm gói npm.

## Không được làm
- Không sửa tay `data/`, `docs/contract.md` hoặc `test/contract.test.js`.
- Không sửa code bằng tay ngoài các task đã commit.
- Không cài gói npm.
- Không tự commit.
