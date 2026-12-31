# laundry-api

API của tiệm giặt ủi Cô Ba (minh họa): nhận đơn, tính tiền theo kg và dịch vụ, trả đồ, báo cáo doanh thu.

| Phương thức | Đường dẫn | Việc |
|---|---|---|
| GET | `/customers/:id` | Thông tin khách, số đơn |
| POST | `/orders` | Nhận đơn: `phone`, `name` (khách mới), `service`, `kg` hoặc `item_count`, `rush` |
| GET | `/orders/:id` | Xem đơn kèm dòng hóa đơn |
| POST | `/orders/:id/return` | Trả đồ, ghi giờ trả |
| GET | `/reports/revenue?from=YYYY-MM-DD&to=YYYY-MM-DD` | Tổng tiền đơn đã trả, tính cả ngày `from` và ngày `to` |

Bảng giá dán ở quầy: giặt sấy 15.000đ/kg (tối thiểu 3 kg), giặt ủi 25.000đ/kg (tối thiểu 3 kg), ủi 12.000đ/kg (tối thiểu 2 kg), giặt khô 60.000đ/món. Cân làm tròn lên 0,5 kg. Gấp trong ngày: cộng 50% (ủi cộng 30%). Khách thành viên giảm 10% cho đơn từ 5 kg (giặt khô: từ 5 món). Tổng làm tròn đến nghìn đồng.

Chạy máy chủ: `npm start` (cổng 8641, đổi bằng biến PORT). Bản này chạy trên cơ sở dữ liệu trong bộ nhớ, mỗi lần chạy nạp lại `data/sample-data.json`.
