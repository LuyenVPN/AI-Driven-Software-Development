# Bài tập Session 12: Thực thi plan theo TDD

Gói này có tám bài nhỏ, mỗi bài luyện một kỹ năng của buổi 12. Đề đầy đủ của từng bài ở trên LMS; nộp đúng tệp đề yêu cầu.

**Tải zip về máy rồi giải nén.** Đọc `SETUP.md`, chạy `node check-environment.js` để biết máy đã sẵn sàng chưa.

## Các bài

| Bài | Thư mục | Kỹ năng | Cấp độ | Thời gian | Mức AI |
|---|---|---|---|---|---|
| 1 | `ex1/` | Đọc lý do đỏ, sửa test cho đỏ đúng lý do | Dễ | 20 phút | AI-0 |
| 2 | `ex2/` | Quyết định ở điểm dừng sau khi agent báo xong | Dễ | 20 phút | AI-0 |
| 3 | `ex3/` | Một vòng đỏ – xanh cho Task 1 (`foldText`) | Trung bình | 40 phút | AI-0 (test), AI-2 (code) |
| 4 | `ex4/` | Viết test cốt lõi cho Task 2 của lệnh chia tiền cơm, commit test đỏ | Trung bình | 30 phút | AI-0 |
| 5 | `ex5/` | Điểm dừng lô Task 1: tìm test bị nới lỏng, sửa code, commit | Khá | 40 phút | AI-0 |
| 6 | `ex6/` | Phản biện ba commit "Task" của plan "sắp xếp" | Khá | 45 phút | AI-0 |
| 7 | `ex7/` | Ba task đầu của plan "tìm kiếm và lọc" theo TDD | Giỏi | 90 phút | AI-0 (test), AI-2 (code) |
| 8 | `ex8/` | Test trường hợp biên bắt được code sai cố ý | Xuất sắc (tùy chọn) | 40 phút | AI-0 |

Làm theo thứ tự 1 đến 8 là dễ nhất, nhưng bài nào cũng làm riêng được: thư mục của bài có đủ thứ bài đó cần (repo dựng bằng script trong chính thư mục đó). Bài 7 gộp Bài 3 thành ba vòng; Bài 8 nối tiếp sau Bài 7 (có repo dựng sẵn tới Task 3, hoặc dùng repo Bài 7 của bạn).

## Công cụ tự kiểm của từng bài

| Bài | Lệnh (đứng trong thư mục của bài) |
|---|---|
| 1 | `node check-ex1.mjs` |
| 2 | `node check-ex2.mjs` |
| 3 | `node check-task1.mjs todo-api` |
| 4, 5 | `python check.py` |
| 6 | `node ../../check.mjs review .` (đứng trong `code-review/todo-sx`) |
| 7 | `node check.mjs lab todo-api` |
| 8 | `node check.mjs advanced todo-api` |

Công cụ chỉ kiểm điều máy kiểm được (thứ tự commit, test đỏ đúng lý do, test không bị nới lỏng, dạng nhật ký). Test có đúng ý spec không, nhật ký có thật không: giảng viên đọc.

## Không được

- Không sửa `check.mjs`, `check.py`, các script `setup-*.js`, `data/`, spec, plan, `AGENTS.md`.
- Không nén `node_modules`, không đưa khóa, mật khẩu, email đăng nhập vào bài nộp.
- Bài 1, 2, 4, 5, 6, 8 không dùng agent hay công cụ AI nào (AI-0).
