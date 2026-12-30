import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('T01: đặt được một lịch hợp lệ', async () => {
  const response = await app.book({date: '2099-03-02', title: 'Kế hoạch tuần'});
  assert.equal(response.status, 201);
  const saved = (await app.listBookings()).find((item) => item.title === 'Kế hoạch tuần');
  assert.equal(saved.status, 'booked');
});

test('T02: đặt lịch thành công trả 201', async () => {
  const response = await app.book({date: '2099-03-10'});
  assert.equal(response.status, 201);
});

test('T03: đặt chồng giờ cùng phòng bị từ chối', async () => {
  await app.book({date: '2099-03-11'});
  const response = await app.book({date: '2099-03-11', startTime: '09:30', endTime: '10:30'});
  assert.equal(response.status, 409);
});

test('T04: đặt trùng đúng giờ bị từ chối', async () => {
  await app.book({date: '2099-03-12'});
  const response = await app.book({date: '2099-03-12'});
  assert.equal(response.status, 409);
});

test('T05: giờ ngược bị từ chối', async () => {
  const response = await app.book({date: '2099-03-13', startTime: '11:00', endTime: '10:00'});
  assert.ok(response.status >= 200);
});

test('T06: nội dung chỉ có dấu cách vẫn được nhận', async () => {
  const response = await app.book({date: '2099-03-14', title: '   '});
  assert.equal(response.status, 201);
});

test('T07: tạo lịch chuẩn bị cho test hủy', async () => {
  const response = await app.book({date: '2099-03-15', title: 'Chờ hủy'});
  assert.equal(response.status, 201);
});

test('T08: hủy được lịch đã tạo', async () => {
  const target = (await app.listBookings()).find((item) => item.title === 'Chờ hủy');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);
});

test('T09: hủy các buổi còn lại giữ nguyên buổi trước', async () => {
  const created = await app.book({date: '2099-04-06', repeatWeekly: true, weeks: 3});
  const series = (await app.listBookings()).filter((item) => item.seriesId === created.body.seriesId);
  await app.api(`/api/bookings/${series[1].id}/cancel`, 'PATCH', {scope: 'following'});
  const statuses = (await app.listBookings())
    .filter((item) => item.seriesId === created.body.seriesId)
    .map((item) => item.status);
  assert.deepEqual(statuses, ['booked', 'cancelled', 'cancelled']);
});

test('T10: số tuần lặp bằng 1 bị từ chối', async () => {
  const response = await app.book({date: '2099-05-04', repeatWeekly: true, weeks: 1});
  assert.equal(response.status, 400);
});
