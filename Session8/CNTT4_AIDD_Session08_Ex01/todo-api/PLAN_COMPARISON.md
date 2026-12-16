# So sánh hai phương án lập plan

Đặng Văn Luyện. Cả hai phương án dùng Codex để mô phỏng bài tập. Phương án ngắn được soạn sau khi phương án chi tiết đã có. Thứ tự commit của nhánh nâng cao mô phỏng trình tự trong đề.

## 1\. Bảng số liệu

|Tiêu chí|Plan tự viết|Plan của agent|
|-|-|-|
|Số task|3|4|
|Task có lệnh kiểm và kết quả mong đợi|3|4|
|Task kiểm mơ hồ hoặc không có lệnh kiểm|0|0|
|Tham chiếu tới task chưa làm (sai thứ tự)|0|0|
|Tiêu chí của spec có lệnh kiểm trong plan|18/21|20/21|
|Số dòng của plan|93|116|

## 2\. Từng điểm khác nhau

|Điểm khác (tiêu chí, tự viết, agent)|Task cụ thể|Giải thích|
|-|-|-|
|Phương án ngắn tập trung lỗi đầu vào ngay ở task đầu|Kiểm hợp đồng đầu vào|Có thể xác nhận tên lạ, giá trị sai và khoảng ngày ngược trước khi thêm các điều kiện lọc.|
|Phương án chi tiết tách cận ngày và có thêm kiểm cận đơn|Lọc theo cận ngày|Kiểm độc lập cận dưới, cận trên và việc không hạn.|

## 3\. Kết luận

* Phương án 3 task gom xử lý đầu vào để kiểm lỗi sớm hơn.
* Phương án 4 task kiểm được 20/21 tiêu chí theo cách đếm của script, so với 18/21 của phương án ngắn.
* Lần sau mình sẽ thêm 2 lệnh riêng cho cận ngày đơn ngay khi lập phương án ngắn.

