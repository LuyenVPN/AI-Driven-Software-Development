# Quản lý tiệm giặt

Phần mềm ghi phiếu cho tiệm Giặt Là Cô Ba. React (giao diện), Node (máy chủ), SQLite (dữ liệu).

## Chạy

Cần Node.js 22.13 trở lên.

    npm install
    npm run build
    npm start

Mở http://localhost:4310

Sau mỗi lần lấy mã mới phải chạy lại `npm run build`, vì `npm start` chỉ phục vụ bản đã build trong `dist/`.

| Lệnh | Việc |
|---|---|
| `npm test` | Chạy test trên cơ sở dữ liệu tạm, không đụng `shop.db` |
| `npm run dev` | Giao diện khi đang viết mã, ở http://localhost:4311. Cần mở thêm `npm start` ở cửa sổ khác |

| Biến môi trường | Mặc định |
|---|---|
| `PORT` | `4310` |
| `DB_PATH` | `shop.db` trong thư mục dự án |

## Chức năng

- Nhập phiếu: tên khách, số điện thoại, số kg, loại dịch vụ, giặt gấp hay không
- Giá mỗi kg: giặt 15.000, giặt sấy 20.000, giặt ủi 30.000
- Giảm 10% cho phiếu từ 5 kg
- Giặt gấp: cộng 30% sau khi giảm giá, hẹn trả trong ngày. Phiếu thường hẹn trả sau 2 ngày
- Trạng thái: mới nhận -> đang giặt -> chờ trả -> đã trả. Chỉ huỷ được phiếu mới nhận
- Tìm theo tên hoặc số điện thoại, lọc theo trạng thái
- Xem số phiếu đã trả và tiền thu hôm nay

Giá và công thức nằm ở một chỗ duy nhất: `src/pricing.js`.

## Dữ liệu

Lưu trong `shop.db` (SQLite). Đây là toàn bộ phiếu của tiệm, **không xoá**. Trước khi cập nhật phần mềm, tắt máy chủ rồi chép tệp này ra một bản dự phòng.

Cơ sở dữ liệu trống sẽ được nạp sẵn 4 phiếu mẫu.

## Tài liệu

- [Tài liệu bàn giao](docs/handover.md)
- [Nhật ký giao việc](docs/delegation-log.md)

## Việc còn lại

- [ ] In phiếu
"# CNTT4_AIDD_Session14_EX12" 
