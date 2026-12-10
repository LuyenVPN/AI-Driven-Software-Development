# Hợp đồng bản 2: thêm hạn cho việc

Bản này thêm vào hợp đồng cũ (`HOP_DONG.md`). Mọi điều ở hợp đồng cũ vẫn đúng nếu bản này không nói khác.

## Ngày

Ngày luôn viết `YYYY-MM-DD` (năm-tháng-ngày), ví dụ `2026-12-20`. Ngày phải có thật trên lịch: `2026-02-30` là không hợp lệ.

## Lệnh `add` có hạn

```text
node todo.js add <tên việc> --han <YYYY-MM-DD>
```

- `--han <ngày>` luôn nằm ở **cuối** lệnh. Phần đứng trước nó là tên việc (có thể nhiều từ, không cần dấu nháy).
- Làm được: in `Đã thêm #<số>: <tên việc> (hạn <ngày>)`. Việc được lưu kèm trường `due` (chuỗi ngày) trong `todos.json`.
- Không có `--han` thì chạy y như bản cũ: in `Đã thêm #<số>: <tên việc>`, và việc **không** có trường `due`.
- Không làm được thì in **một dòng** nêu lý do, thoát mã 1, giữ nguyên dữ liệu. Có ba trường hợp: ngày sai định dạng (ví dụ `20-12-2026`), ngày không có thật (ví dụ `2026-02-30`), thiếu giá trị sau `--han`.

## Lệnh `list` khi có hạn

- Việc **có** hạn: `#<số> [ ] <tên việc> (hạn <ngày>)` (hoặc `[x]` nếu đã xong).
- Việc **không** có hạn: giữ y nguyên như bản cũ. Dữ liệu cũ (việc không có trường `due`) vẫn đọc và in đúng.

## Lệnh `due`

```text
node todo.js due [<ngày>]
```

- In các việc **chưa xong**, **có hạn**, và hạn **nhỏ hơn hoặc bằng** `<ngày>`. Không đưa `<ngày>` thì dùng ngày hôm nay của máy.
- Xếp theo hạn tăng dần; cùng hạn thì số nhỏ trước.
- Mỗi dòng: `#<số> [ ] <tên việc> (hạn <ngày>)`. Việc có hạn **nhỏ hơn** `<ngày>` (đã quá hạn) thêm `, quá hạn` trước dấu đóng ngoặc: `#<số> [ ] <tên việc> (hạn <ngày>, quá hạn)`.
- Không có việc nào thì in `Không có việc đến hạn.` và thoát mã 0.
- `<ngày>` sai định dạng hoặc không có thật: một dòng nêu lý do, thoát mã 1.
- `due` chỉ đọc, không ghi dữ liệu.
