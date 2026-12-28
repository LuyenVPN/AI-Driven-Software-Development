import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

const getTodayLocalISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

test('không tìm thấy booking trả về 404', async () => {
  const response = await app.api('/api/bookings/999999/reschedule', 'PATCH', {
    startTime: '10:00',
    endTime: '11:00',
  });
  assert.equal(response.status, 404);
  assert.equal(typeof response.body.error, 'string');
});

test('giờ bắt đầu hoặc kết thúc sai định dạng HH:MM trả về 400', async () => {
  await app.book({date: '2099-07-01', title: 'Sai định dạng giờ'});
  const target = (await app.listBookings()).find((item) => item.title === 'Sai định dạng giờ');

  const invalidStart = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '9:00',
    endTime: '10:00',
  });
  assert.equal(invalidStart.status, 400);
  assert.equal(typeof invalidStart.body.error, 'string');

  const invalidEnd = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '09:00',
    endTime: '25:00',
  });
  assert.equal(invalidEnd.status, 400);
  assert.equal(typeof invalidEnd.body.error, 'string');
});

test('giờ kết thúc bằng hoặc trước giờ bắt đầu trả về 400', async () => {
  await app.book({date: '2099-07-02', title: 'Giờ kết thúc không hợp lệ'});
  const target = (await app.listBookings()).find((item) => item.title === 'Giờ kết thúc không hợp lệ');

  const equalTime = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '10:00',
    endTime: '10:00',
  });
  assert.equal(equalTime.status, 400);
  assert.equal(typeof equalTime.body.error, 'string');

  const earlierEnd = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '10:00',
  });
  assert.equal(earlierEnd.status, 400);
  assert.equal(typeof earlierEnd.body.error, 'string');
});

test('booking đã hủy trả về 409 và giữ nguyên dữ liệu', async () => {
  await app.book({date: '2099-07-03', title: 'Lịch đã hủy'});
  const target = (await app.listBookings()).find((item) => item.title === 'Lịch đã hủy');
  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 409);
  assert.equal(typeof response.body.error, 'string');

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('booking đã bắt đầu hoặc đang diễn ra trả về 409 và giữ nguyên dữ liệu', async () => {
  await app.book({
    date: getTodayLocalISO(),
    startTime: '00:00',
    endTime: '23:59',
    title: 'Đang diễn ra',
  });
  const target = (await app.listBookings()).find((item) => item.title === 'Đang diễn ra');

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '10:00',
    endTime: '11:00',
  });
  assert.equal(response.status, 409);
  assert.equal(typeof response.body.error, 'string');

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
  assert.equal(saved.startTime, '00:00');
  assert.equal(saved.endTime, '23:59');
});

test('booking hợp lệ, chưa bắt đầu và khoảng giờ hợp lệ trả về 501 và chưa đổi dữ liệu', async () => {
  await app.book({date: '2099-07-04', title: 'Chưa bắt đầu hợp lệ'});
  const target = (await app.listBookings()).find((item) => item.title === 'Chưa bắt đầu hợp lệ');

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 501);
  assert.equal(typeof response.body.error, 'string');

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});
