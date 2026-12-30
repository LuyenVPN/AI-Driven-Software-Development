import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('T1: nội dung chỉ có dấu cách thì bị từ chối', async () => {
  const response = await app.book({date: '2099-08-03', title: '   '});
  assert.equal(response.status, 400);
});

test('T2: nội dung bình thường vẫn được nhận', async () => {
  const response = await app.book({date: '2099-08-04', title: 'Họp nhóm'});
  assert.equal(response.status, 201);
});
