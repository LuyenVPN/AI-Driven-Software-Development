import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('đặt được một lịch hợp lệ', async () => {
  const response = await app.book({date: '2099-03-02', title: 'Kế hoạch tuần'});
  assert.equal(response.status, 201);
  const saved = (await app.listBookings()).find((item) => item.title === 'Kế hoạch tuần');
  assert.equal(saved.status, 'booked');
});

test('giờ kết thúc không sau giờ bắt đầu thì bị từ chối', async () => {
  const response = await app.book({date: '2099-03-03', startTime: '10:00', endTime: '10:00'});
  assert.equal(response.status, 400);
});

test('đặt chồng giờ cùng phòng bị từ chối', async () => {
  assert.equal((await app.book({date: '2099-03-04'})).status, 201);
  const response = await app.book({date: '2099-03-04', startTime: '09:30', endTime: '10:30'});
  assert.equal(response.status, 409);
});

test('hai lịch liền kề đều được nhận', async () => {
  assert.equal((await app.book({date: '2099-03-05'})).status, 201);
  const response = await app.book({date: '2099-03-05', startTime: '10:00', endTime: '11:00'});
  assert.equal(response.status, 201);
});

test('chuỗi lặp trùng một tuần thì báo ngày trùng, chưa lưu gì', async () => {
  assert.equal((await app.book({date: '2099-04-13', title: 'Lịch chặn'})).status, 201);
  const response = await app.book({date: '2099-04-06', title: 'Chuỗi trùng', repeatWeekly: true, weeks: 3});
  assert.equal(response.status, 409);
  assert.deepEqual(response.body.conflictDates, ['2099-04-13']);
  assert.equal((await app.listBookings()).filter((item) => item.title === 'Chuỗi trùng').length, 0);
});

test('đặt lặp 3 tuần tạo đúng 3 buổi cách nhau 7 ngày', async () => {
  const response = await app.book({date: '2099-05-04', repeatWeekly: true, weeks: 3});
  assert.equal(response.status, 201);
  assert.deepEqual(response.body.dates, ['2099-05-04', '2099-05-11', '2099-05-18']);
});

test('hủy lịch chỉ đổi trạng thái, không xóa dòng', async () => {
  await app.book({date: '2099-06-01', title: 'Sẽ hủy'});
  const target = (await app.listBookings()).find((item) => item.title === 'Sẽ hủy');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);
  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});

test('hủy lịch không tồn tại trả 404', async () => {
  const response = await app.api('/api/bookings/999999/cancel', 'PATCH', {scope: 'single'});
  assert.equal(response.status, 404);
});

test('hủy lịch đã qua bị từ chối, lịch vẫn "Đã đặt"', async () => {
  await app.book({date: '2020-03-02', title: 'Đã qua'});
  const target = (await app.listBookings()).find((item) => item.title === 'Đã qua');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
});
