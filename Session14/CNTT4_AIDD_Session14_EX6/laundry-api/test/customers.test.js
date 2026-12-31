const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

test('GET /customers/1 trả khách và số đơn', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/customers/1');
  await app.close();
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { id: 1, name: 'Nguyễn Thị Lan', phone: '0900000101', member: true, order_count: 2 });
});

test('GET /customers/99 không có thì 404', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/customers/99');
  await app.close();
  assert.equal(r.status, 404);
  assert.equal(r.body.error.code, 'CUSTOMER_NOT_FOUND');
});
