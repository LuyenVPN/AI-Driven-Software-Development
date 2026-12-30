import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('S1: đặt lịch cho buổi họp sắp tới', async () => {
  const response = await app.book({date: '2026-01-05', title: 'Buổi sắp tới'});
  assert.equal(response.status, 201);
});

test('S2: hủy được lịch chưa bắt đầu', async () => {
  const target = (await app.listBookings()).find((item) => item.title === 'Buổi sắp tới');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);
});

test('S3: khung giờ đã hủy đặt lại được', async () => {
  const response = await app.book({date: '2026-01-05', title: 'Đặt lại'});
  assert.equal(response.status, 201);
});

test('S4: hủy lịch đã qua bị từ chối', async () => {
  await app.book({date: '2020-03-02', title: 'Đã qua'});
  const target = (await app.listBookings()).find((item) => item.title === 'Đã qua');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
});
