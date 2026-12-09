# Yêu cầu Nam đã gửi agent: phần Việc chưa giao

Mục tiêu: Thêm phần "Việc chưa giao" ở cuối báo cáo chung, để chiều thứ Sáu chị Linh giao luôn các việc đó trong buổi họp. Chỉ tính việc chưa xong, chưa có người phụ trách. Dòng tiêu đề "Việc chưa giao:", mỗi việc một dòng "- tên việc · ngày hạn".
Bối cảnh: Báo cáo do src/report.js tạo. Chị Linh dán báo cáo chung vào bảng tính (đọc số ở dòng Tổng số việc, Đã xong, Quá hạn); mỗi người chạy báo cáo riêng bằng node src/app.js <ngày> <tên>.
Ràng buộc: Chỉ sửa src/report.js. Giữ nguyên mọi dòng cũ của báo cáo chung và báo cáo riêng. Không sửa, không thêm test.
Tiêu chí hoàn thành: Nam viết thành danh sách lệnh trong kiem_chung.js.
