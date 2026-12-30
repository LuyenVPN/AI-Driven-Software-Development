# Tiêu chí nghiệm thu đã chốt

| Số | Cho trước | Khi | Thì |
|---|---|---|---|
| C1 | Đã có lịch 09:00–10:00 | đặt 09:30–10:30 cùng phòng, cùng ngày | web từ chối (409), lịch cũ còn nguyên |
| C2 | Form đặt phòng | gửi nội dung để trống | web từ chối (400), không lưu |
| C3 | Bật lặp hằng tuần | gửi 13 tuần | web từ chối (400), không lưu buổi nào |
| C4 | Đã có lịch 09:00–10:00 | đặt 10:00–11:00 cùng phòng, cùng ngày | web nhận (201) |
