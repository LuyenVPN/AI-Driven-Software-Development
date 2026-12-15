# Spec Review: Booking Window

## 1. Mục tiêu

Rà soát `booking-window.md` bằng cách đối chiếu với các quyết định nghiệp vụ trong `team-answers.md`.

Mục tiêu là phát hiện:
- Những quyết định còn bỏ ngỏ.
- Những yêu cầu agent tự thêm mà chưa được xác nhận.
- Những nội dung thay đổi so với quyết định đã chốt.
- Những yêu cầu còn thiếu hoặc chưa đủ rõ ràng.

## 2. Tài liệu đối chiếu

| Tài liệu | Vai trò |
|---|---|
| `team-answers.md` | Nguồn quyết định nghiệp vụ đã được chốt |
| `booking-window.md` (bản gốc) | Spec cần được rà soát |
| `booking-window.md` (bản sửa) | Spec sau khi xử lý các vấn đề |

## 3. Kết quả tự rà soát

Đọc spec ban đầu và đối chiếu với `team-answers.md` trước khi thực hiện review độc lập.

| STT | Câu trong spec | Loại vấn đề | Chốt lại thế nào |
|---:|---|---|---|
| 1 | "chỉ cho đặt trong khoảng một tháng tới" | Đổi điều đã chốt | Thay bằng tối đa 14 ngày kể từ hôm nay. |
| 2 | "Nếu muốn, thêm màn quản trị để đổi số ngày." | Tự thêm | Xóa vì đã chốt không làm màn quản trị. |
| 3 | "Lịch đã đặt từ trước mà vượt giới hạn sẽ bị hủy hoặc giữ nguyên." | Bỏ ngỏ | Lịch cũ phải được giữ nguyên, kể cả khi vượt quá 14 ngày. |
| 4 | "Ngày cuối cùng của khoảng cho phép có thể được tính hoặc không." | Bỏ ngỏ | Tính cả ngày thứ 14. |
| 5 | "Đổi giờ một lịch không cần kiểm giới hạn vì ngày không đổi." | Tự thêm | Cần xác định rõ phạm vi ngoại lệ, không tự mặc định mọi thao tác chỉnh sửa đều được miễn kiểm tra. |
| 6 | "Giới hạn được kiểm ở màn Đặt phòng." | Thiếu | Bổ sung kiểm tra ở máy chủ, không chỉ ở giao diện. |
| 7 | "ngày đã qua" | Thiếu | Ghi rõ hôm nay vẫn đặt được, ngày trước hôm nay thì không. |
| 8 | "web từ chối và báo lỗi phù hợp." | Thiếu | Máy chủ phải từ chối và thông báo phải ghi rõ ngày xa nhất còn được đặt. |
| 9 | Tiêu chí 1: "Đặt một ngày trong khoảng cho phép thì thành công." | Thiếu | Xác định rõ hôm nay và ngày thứ 14 đều hợp lệ. |
| 10 | Tiêu chí 2: "Đặt một ngày quá xa thì hệ thống xử lý hợp lý." | Bỏ ngỏ | Xác định rõ ngày sau ngày thứ 14 phải bị từ chối. |

### Các quyết định còn thiếu trong phần phạm vi

Spec ban đầu chưa thể hiện đầy đủ hai quyết định đã chốt:

- Không giới hạn số lượng đặt phòng theo từng người.
- Không hỗ trợ duyệt ngoại lệ.

Cả hai nội dung cần được ghi rõ trong phần Phạm vi.

## 4. Kết quả review độc lập

Sau khi tự rà soát, thực hiện thêm một lượt đánh giá độc lập với vai trò reviewer để tìm các vấn đề có thể bị bỏ sót.

Lưu ý: Đây là lượt review độc lập mô phỏng trong cùng quá trình làm việc, không phải kết quả từ một agent thứ hai trong hội thoại ChatGPT riêng biệt.

### 4.1. Những vấn đề reviewer tìm thêm được

| STT | Vấn đề | Nhận xét |
|---:|---|---|
| 1 | Hôm nay có được đặt không? | Spec chưa nói rõ, trong khi quyết định nghiệp vụ xác nhận hôm nay hợp lệ. |
| 2 | Kiểm tra phía máy chủ | Spec chỉ đề cập màn Đặt phòng, chưa đảm bảo API từ chối yêu cầu không hợp lệ. |
| 3 | Tiêu chí nghiệm thu | Các tiêu chí ban đầu chưa đủ cụ thể để kiểm thử từng trường hợp biên. |
| 4 | Không giới hạn theo người | Chưa ghi rõ trong phần Phạm vi. |
| 5 | Không duyệt ngoại lệ | Chưa ghi rõ trong phần Phạm vi. |

### 4.2. Những vấn đề reviewer bỏ sót hoặc báo nhầm

| STT | Vấn đề | Đánh giá | Giải thích |
|---:|---|---|---|
| 1 | Ngày thứ 14 | Không phải vấn đề mới | Audit ban đầu đã phát hiện việc bỏ ngỏ ngày cuối cùng của khoảng cho phép. |
| 2 | Lịch cũ vượt giới hạn | Không phải vấn đề mới | Audit ban đầu đã phát hiện và đối chiếu được với quyết định giữ nguyên lịch cũ. |
| 3 | Ngoại lệ khi đổi giờ | Cần phân biệt | Không nên kết luận rằng việc đổi giờ là yêu cầu sai. Vấn đề là spec chưa có đủ căn cứ để xác định phạm vi ngoại lệ. |

### 4.3. Đánh giá kết quả review

Reviewer bổ sung được các yêu cầu còn thiếu về phạm vi, ngày hiện tại, kiểm tra phía máy chủ và khả năng nghiệm thu.

Tuy nhiên, reviewer không tìm ra một loại vấn đề hoàn toàn mới ngoài các nhóm vấn đề đã được audit ban đầu nhận diện. Một số nội dung chỉ là cách diễn đạt lại hoặc nhấn mạnh các phát hiện trước đó.

## 5. Các quyết định tự chốt

Sau khi đối chiếu hai tài liệu và review lại, vẫn có một điểm chưa được `team-answers.md` xác định cụ thể: hành vi khi chỉnh sửa lịch đã đặt.

| STT | Vấn đề | Quyết định | Lý do |
|---:|---|---|---|
| 1 | Chỉ thay đổi giờ, giữ nguyên ngày | Không cần kiểm tra lại giới hạn | Ngày đặt phòng không thay đổi nên không tạo ra lịch đặt ở một ngày mới. |
| 2 | Thay đổi ngày của lịch đã đặt | Phải kiểm tra giới hạn 14 ngày | Tránh việc chỉnh sửa lịch để đưa ngày đặt ra ngoài phạm vi cho phép. |

Đây là quyết định được bổ sung trong quá trình hoàn thiện spec, không phải nội dung đã được xác nhận trong buổi hỏi đáp ban đầu.

Các quyết định còn lại đều được lấy trực tiếp từ `team-answers.md`.

## 6. Kết quả cập nhật spec

Đã cập nhật `booking-window.md` theo các quyết định nghiệp vụ đã chốt và những điểm được bổ sung trong quá trình review.

### 6.1. Nội dung đã sửa

| STT | Nội dung | Kết quả |
|---:|---|---|
| 1 | Giới hạn đặt trước | Sửa từ một tháng thành 14 ngày. |
| 2 | Ngày cuối cùng | Xác định ngày thứ 14 được tính. |
| 3 | Ngày hiện tại | Xác định hôm nay được đặt. |
| 4 | Ngày quá khứ | Xác định ngày đã qua không được đặt. |
| 5 | Lịch cũ | Giữ nguyên lịch đã đặt trước đó. |
| 6 | Kiểm tra giới hạn | Bổ sung kiểm tra phía máy chủ. |
| 7 | Thông báo lỗi | Ghi rõ ngày xa nhất còn được đặt. |
| 8 | Màn quản trị | Xóa yêu cầu tùy chọn. |
| 9 | Hạn mức theo người | Xác định không giới hạn. |
| 10 | Duyệt ngoại lệ | Xác định không hỗ trợ. |
| 11 | Chỉnh sửa lịch | Làm rõ hành vi đổi giờ và đổi ngày. |
| 12 | Tiêu chí nghiệm thu | Bổ sung các trường hợp kiểm thử cụ thể. |

### 6.2. Kiểm tra tính nhất quán

| Quyết định trong `team-answers.md` | Spec sau chỉnh sửa |
|---|---|
| Tối đa 14 ngày kể từ hôm nay | Khớp |
| Tính cả ngày thứ 14 | Khớp |
| Hôm nay đặt được | Khớp |
| Ngày đã qua không được đặt | Khớp |
| Lịch cũ giữ nguyên | Khớp |
| Máy chủ phải từ chối | Khớp |
| Thông báo ghi ngày xa nhất | Khớp |
| Không làm màn quản trị | Khớp |

## 7. Kết luận

Spec ban đầu có nhiều điểm bỏ ngỏ, tự thêm yêu cầu và thay đổi quyết định nghiệp vụ đã chốt. Nếu triển khai ngay từ bản gốc, agent có thể hiểu sai giới hạn đặt phòng hoặc tự triển khai những chức năng không nằm trong phạm vi.

Sau khi rà soát, review và cập nhật, spec đã xác định rõ giới hạn 14 ngày, các trường hợp biên, hành vi của máy chủ và tiêu chí nghiệm thu.

`team-answers.md` được giữ nguyên. Không viết code trong quá trình thực hiện bài tập.