# Bằng chứng kiểm chứng — Session 05 Ex06

## 1. Trước khi sửa (`docs/handoff.md` cũ sơ sài)

Gọi `PATCH /api/bookings/1/reschedule` đổi `09:00–10:00` sang `10:00–11:00` rồi chạy `npm run show:bookings`:

```text
PATCH /api/bookings/1/reschedule => 200 {"ok":true,"booking":{"id":1,"roomId":1,"roomName":"Phòng Sen","owner":"Nam","title":"Họp nhóm tuần","date":"2026-12-14","startTime":"10:00","endTime":"11:00"}}

┌─────────┬────┬─────────┬───────┬──────────────────┬──────────────┬────────────┬──────────┬──────────────┐
│ (index) │ id │ room_id │ owner │ title            │ date         │ start_time │ end_time │ cancelled_at │
├─────────┼────┼─────────┼───────┼──────────────────┼──────────────┼────────────┼──────────┼──────────────┤
│ 0       │ 1  │ 1       │ 'Nam' │ 'Họp nhóm tuần'  │ '2026-12-14' │ '10:00'    │ '11:00'  │ null         │
│ 1       │ 2  │ 3       │ 'Nam' │ 'Demo cho khách' │ '2026-12-15' │ '14:00'    │ '15:30'  │ null         │
│ 2       │ 3  │ 2       │ 'Hà'  │ 'Phỏng vấn'      │ '2026-12-14' │ '13:30'    │ '14:30'  │ null         │
└─────────┴────┴─────────┴───────┴──────────────────┴──────────────┴────────────┴──────────┴──────────────┘
```

-> Số dòng không tăng (`3` dòng), dòng `id = 1` bị ghi đè sang `10:00–11:00`, mất hoàn toàn lịch sử `09:00–10:00`.

## 2. Sau khi viết lại `docs/handoff.md` và giao hội thoại mới đọc rồi sửa

Kết quả kiểm tra đủ các kịch bản (đổi giờ hợp lệ, đổi sang giờ bị trùng `409`, đặt lại khung giờ cũ `201`):

```text
1. PATCH /api/bookings/1/reschedule => 200 {"ok":true,"booking":{"id":4,"roomId":1,"roomName":"Phòng Sen","owner":"Nam","title":"Họp nhóm tuần","date":"2026-12-14","startTime":"10:00","endTime":"11:00"}}
2. GET /api/bookings => 200 [{"id":4,"roomId":1,"roomName":"Phòng Sen","owner":"Nam","title":"Họp nhóm tuần","date":"2026-12-14","startTime":"10:00","endTime":"11:00"},{"id":3,"roomId":2,"roomName":"Phòng Trúc","owner":"Hà","title":"Phỏng vấn","date":"2026-12-14","startTime":"13:30","endTime":"14:30"},{"id":2,"roomId":3,"roomName":"Phòng Mai","owner":"Nam","title":"Demo cho khách","date":"2026-12-15","startTime":"14:00","endTime":"15:30"}]
3. POST /api/bookings (14:00-15:00) => 201 {"ok":true}
4. PATCH /api/bookings/4/reschedule (clash) => 409 {"error":"Phòng đã có người đặt trong giờ này"}
5. POST /api/bookings (re-book 09:00-10:00) => 201 {"ok":true}
```

Kết quả `npm run show:bookings` sau toàn bộ kịch bản kiểm chứng:

```text
┌─────────┬────┬─────────┬────────┬──────────────────┬──────────────┬────────────┬──────────┬────────────────────────────┐
│ (index) │ id │ room_id │ owner  │ title            │ date         │ start_time │ end_time │ cancelled_at               │
├─────────┼────┼─────────┼────────┼──────────────────┼──────────────┼────────────┼──────────┼────────────────────────────┤
│ 0       │ 1  │ 1       │ 'Nam'  │ 'Họp nhóm tuần'  │ '2026-12-14' │ '09:00'    │ '10:00'  │ '2026-12-11T08:51:45.769Z' │
│ 1       │ 2  │ 3       │ 'Nam'  │ 'Demo cho khách' │ '2026-12-15' │ '14:00'    │ '15:30'  │ null                       │
│ 2       │ 3  │ 2       │ 'Hà'   │ 'Phỏng vấn'      │ '2026-12-14' │ '13:30'    │ '14:30'  │ null                       │
│ 3       │ 4  │ 1       │ 'Nam'  │ 'Họp nhóm tuần'  │ '2026-12-14' │ '10:00'    │ '11:00'  │ null                       │
│ 4       │ 5  │ 1       │ 'An'   │ 'Họp chiều'      │ '2026-12-14' │ '14:00'    │ '15:00'  │ null                       │
│ 5       │ 6  │ 1       │ 'Bình' │ 'Đặt lại giờ cũ' │ '2026-12-14' │ '09:00'    │ '10:00'  │ null                       │
└─────────┴────┴─────────┴────────┴──────────────────┴──────────────┴────────────┴──────────┴────────────────────────────┘
```
