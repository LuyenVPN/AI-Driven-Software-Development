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

test('từ chối hủy lịch trong quá khứ (đã bắt đầu)', async () => {
  assert.equal(
    (await app.book({date: '2020-01-15', startTime: '09:00', endTime: '10:00', title: 'Lịch quá khứ'})).status,
    201,
  );
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch quá khứ');

  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
  assert.match(response.body.error, /đã bắt đầu/i);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
});

test('từ chối hủy lịch đúng thời điểm bắt đầu (biên start === now)', async () => {
  const fixedApp = await startTestServer({APP_NOW: '2026-12-20T09:00:00'});
  try {
    assert.equal(
      (await fixedApp.book({date: '2026-12-20', startTime: '09:00', endTime: '10:00', title: 'Lịch đúng giờ'})).status,
      201,
    );
    const target = (await fixedApp.listBookings()).find((item) => item.title === 'Lịch đúng giờ');

    const response = await fixedApp.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
    assert.equal(response.status, 409);
    assert.match(response.body.error, /đã bắt đầu/i);

    const saved = (await fixedApp.listBookings()).find((item) => item.id === target.id);
    assert.equal(saved.status, 'booked');
  } finally {
    await fixedApp.stop();
  }
});

test('từ chối hủy các buổi còn lại khi buổi đang chọn đã bắt đầu (scope following)', async () => {
  assert.equal(
    (await app.book({date: '2020-02-03', title: 'Chuỗi quá khứ', repeatWeekly: true, weeks: 3})).status,
    201,
  );
  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi quá khứ');
  assert.equal(seriesItems.length, 3);

  const response = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(response.status, 409);
  assert.match(response.body.error, /đã bắt đầu/i);

  const refreshed = (await app.listBookings()).filter((item) => item.title === 'Chuỗi quá khứ');
  assert.equal(refreshed[0].status, 'booked');
  assert.equal(refreshed[1].status, 'booked');
  assert.equal(refreshed[2].status, 'booked');
});

test('cho phép hủy lịch chưa bắt đầu (1 phút trước giờ bắt đầu)', async () => {
  const fixedApp = await startTestServer({APP_NOW: '2026-12-20T08:59:00'});
  try {
    assert.equal(
      (await fixedApp.book({date: '2026-12-20', startTime: '09:00', endTime: '10:00', title: 'Lịch sát giờ'})).status,
      201,
    );
    const target = (await fixedApp.listBookings()).find((item) => item.title === 'Lịch sát giờ');

    const response = await fixedApp.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
    assert.equal(response.status, 200);

    const saved = (await fixedApp.listBookings()).find((item) => item.id === target.id);
    assert.equal(saved.status, 'cancelled');
  } finally {
    await fixedApp.stop();
  }
});
