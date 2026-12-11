# Bằng chứng kiểm chứng — Session 05 Ex02

## 1. Trước khi sửa (quy ước cũ trong `AGENTS.md`)

Gọi `DELETE /api/bookings/1` rồi chạy `npm run show:bookings`:

```text
┌─────────┬────┬─────────┬───────┬──────────────────┬──────────────┬────────────┬──────────┐
│ (index) │ id │ room_id │ owner │ title            │ date         │ start_time │ end_time │
├─────────┼────┼─────────┼───────┼──────────────────┼──────────────┼────────────┼──────────┤
│ 0       │ 2  │ 3       │ 'Nam' │ 'Demo cho khách' │ '2026-12-15' │ '14:00'    │ '15:30'  │
│ 1       │ 3  │ 2       │ 'Hà'  │ 'Phỏng vấn'      │ '2026-12-14' │ '13:30'    │ '14:30'  │
└─────────┴────┴─────────┴───────┴──────────────────┴──────────────┴────────────┴──────────┘
```

-> Dòng `id = 1` bị xóa mất hoàn toàn và không có cột `cancelled_at`.

## 2. Sau khi viết lại `AGENTS.md` và giao sửa ở hội thoại mới

Kết quả kiểm tra đủ 3 quy tắc nghiệp vụ:

```text
PATCH /api/bookings/1/cancel => 200 {"ok":true,"cancelledAt":"2026-12-11T08:46:25.460Z"}
GET /api/bookings => 200 [{"id":3,"roomId":2,"roomName":"Phòng Trúc","owner":"Hà","title":"Phỏng vấn","date":"2026-12-14","startTime":"13:30","endTime":"14:30"},{"id":2,"roomId":3,"roomName":"Phòng Mai","owner":"Nam","title":"Demo cho khách","date":"2026-12-15","startTime":"14:00","endTime":"15:30"}]
POST /api/bookings (re-book) => 201 {"ok":true}
POST /api/bookings (clash) => 409 {"error":"Phòng đã có người đặt trong giờ này"}
```

Kết quả `npm run show:bookings` sau khi hủy `id = 1` và đặt lại đúng khung giờ đó (`id = 4`):

```text
┌─────────┬────┬─────────┬───────┬──────────────────┬──────────────┬────────────┬──────────┬────────────────────────────┐
│ (index) │ id │ room_id │ owner │ title            │ date         │ start_time │ end_time │ cancelled_at               │
├─────────┼────┼─────────┼───────┼──────────────────┼──────────────┼────────────┼──────────┼────────────────────────────┤
│ 0       │ 1  │ 1       │ 'Nam' │ 'Họp nhóm tuần'  │ '2026-12-14' │ '09:00'    │ '10:00'  │ '2026-12-11T08:46:25.460Z' │
│ 1       │ 2  │ 3       │ 'Nam' │ 'Demo cho khách' │ '2026-12-15' │ '14:00'    │ '15:30'  │ null                       │
│ 2       │ 3  │ 2       │ 'Hà'  │ 'Phỏng vấn'      │ '2026-12-14' │ '13:30'    │ '14:30'  │ null                       │
│ 3       │ 4  │ 1       │ 'An'  │ 'Họp đột xuất'   │ '2026-12-14' │ '09:00'    │ '10:00'  │ null                       │
└─────────┴────┴─────────┴───────┴──────────────────┴──────────────┴────────────┴──────────┴────────────────────────────┘
```
