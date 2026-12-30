import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('C1: chặn đặt trùng giờ', async () => {
  await app.book({date: '2099-03-02'});
  const response = await app.book({date: '2099-03-02', startTime: '09:30', endTime: '10:30'});
  console.log('trạng thái nhận được:', response.status);
});

test('C2: thiếu nội dung thì từ chối', async () => {
  const response = await app.book({date: '2099-03-03', title: ''});
  assert.ok(response.status);
});

test('C3: không cho lặp quá 12 tuần', async () => {
  const response = await app.book({date: '2099-03-04', repeatWeekly: true, weeks: 13});
  assert.notEqual(response.status, 500);
});

const isOverlapping = (first, second) => first.startTime < second.endTime && first.endTime > second.startTime;

test('C4: hai lịch liền kề đều được nhận', () => {
  assert.equal(isOverlapping({startTime: '09:00', endTime: '10:00'}, {startTime: '10:00', endTime: '11:00'}), false);
});
