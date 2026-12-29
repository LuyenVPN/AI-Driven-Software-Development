import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => {
  app = await startTestServer();
});
after(async () => {
  await app.stop();
});

test('từ chối hủy lịch đã hủy trước đó (scope single)', async () => {
  assert.equal((await app.book({date: '2099-07-01', title: 'Họp đã hủy một lần'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Họp đã hủy một lần');

  const firstCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error, /đã được hủy/i);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});

test('từ chối hủy các buổi còn lại khi lịch đang chọn đã hủy (scope following)', async () => {
  assert.equal(
    (await app.book({date: '2099-07-10', title: 'Chuỗi lặp hủy trùng', repeatWeekly: true, weeks: 3})).status,
    201,
  );
  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi lặp hủy trùng');
  assert.equal(seriesItems.length, 3);

  const firstCancel = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error, /đã được hủy/i);

  const refreshed = (await app.listBookings()).filter((item) => item.title === 'Chuỗi lặp hủy trùng');
  assert.equal(refreshed[0].status, 'cancelled');
  assert.equal(refreshed[1].status, 'booked');
  assert.equal(refreshed[2].status, 'booked');
});
