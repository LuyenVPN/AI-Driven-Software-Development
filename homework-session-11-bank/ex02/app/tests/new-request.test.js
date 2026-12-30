import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('lịch bắt đầu đúng lúc lịch trước kết thúc phải bị từ chối', async () => {
  assert.equal((await app.book({date: '2099-07-06'})).status, 201);
  const response = await app.book({date: '2099-07-06', startTime: '10:00', endTime: '11:00'});
  assert.equal(response.status, 409);
});
