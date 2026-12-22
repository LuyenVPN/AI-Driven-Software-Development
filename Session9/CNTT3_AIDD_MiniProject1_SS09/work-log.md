# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: không sử dụng (làm trong Copilot SDK trong VS Code)
Mô hình agent đã dùng: Copilot
Preset quyền (Settings > General > Global Permissions > Permission preset): không áp dụng
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): ...

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Chọn đề library và chốt lệnh mở tìm sách. | Copilot nêu ba cách làm; đề xuất một lệnh `search <từ khóa>`. | Chọn `search`, tìm đồng thời tên sách và tác giả, không dấu/hoa thường. |
| 2 | Brainstorm | Xác nhận thiết kế có ghi spec hay không? | Copilot trình bày lại luồng tìm, kết quả còn bản và trường hợp không khớp. | Xác nhận; ghi spec khi đã duyệt. |
| 3 | Brainstorm | Chốt cách chuẩn hóa từ khóa và thứ tự kết quả. | Agent hỏi "Từ khóa có tìm theo mã sách không?"; đề xuất tìm không dấu trên tên, tác giả và mã. | Chọn tìm trên tên sách, tác giả và mã theo thứ tự `books.json`. |
| 3 | Plan | Lập plan sau khi spec đã duyệt. | Copilot chia app thành 5 task độc lập, mỗi task có Run và Expected. | Giữ plan 5 task. |
| 4 | Plan | Lập plan cho spec đã duyệt. | Agent đề xuất 5 task và dừng trước khi sửa code. | Chốt plan 5 task. |
| 5 | Task 1 | Làm Task 1 trong plan library. | Agent báo thêm lệnh `books` và 8 dòng sách. | Giữ. |
| 6 | Task 2 | Làm Task 2 trong plan library. | Agent bổ sung kiểm lỗi và tạo phiếu mượn. | Giữ. |
| 7 | Task 3 | Làm Task 3 trong plan library. | Agent bổ sung trả đúng/trễ và ghi dữ liệu. | Giữ. |
| 8 | Task 4 | Làm Task 4 trong plan library. | Agent lọc và sắp phiếu quá hạn. | Giữ. |
| 9 | Task 5 | Làm Task 5 trong plan library. | Agent bổ sung `search`, test không dấu và test mã sách. | Giữ. |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | User story | Giữ | Đúng vai trò chị Ngọc và mục tiêu trả lời bạn đọc nhanh. |
| 2 | Spec | Tiêu chí 4 lệnh hợp đồng | Giữ | Có đối chiếu trực tiếp `docs/contract.md`. |
| 3 | Spec | Tiêu chí lệnh `search` | Giữ | Đủ hai luồng thành công và lỗi. |
| 4 | Spec | Trường hợp không dấu/hoa thường | Giữ | Phù hợp tin nhắn chị Ngọc. |
| 5 | Spec | Ngoài phạm vi | Giữ | Không phân trang và không sửa dữ liệu bằng lệnh. |
| 6 | Plan | 5 task | Giữ | Mỗi task nhỏ, có Run và Expected rõ. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | 2ac589f | Agent | `node scripts/try.js books` và test pattern `books:` | 8 dòng, 1 test pass | Giữ | Danh sách đúng thứ tự dữ liệu. |
| 2 | 160c628 | Agent | test pattern `borrow:` | 9 test pass | Giữ | Thứ tự lỗi và ghi phiếu đúng hợp đồng. |
| 3 | 0b373bd | Agent | test pattern `return:` | 4 test pass | Giữ | Trả trễ tính 8 ngày. |
| 4 | 03fd0fb | Agent | test pattern `overdue:` | 2 test pass | Giữ | PM003 đứng trước PM009. |
| 5 | 3f0d2c6 | Agent | `npm test` và các lệnh `search` | 26 test pass sau fix | Giữ | Thêm tìm không dấu và hai biên được review. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.
### Lượt 1
```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2
```text
Xác nhận thiết kế search chung tìm tên sách và tên tác giả, không phân biệt dấu/hoa thường, và in số bản còn.
```

### Lượt 3
```text
Chọn thêm mã sách làm trường hợp khớp; giữ thứ tự trong books.json và lỗi không tìm thấy.
```

### Lượt 4
```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó.
Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 5
```text
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 6
```text
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 7
```text
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 8
```text
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 9
```text
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
````.
