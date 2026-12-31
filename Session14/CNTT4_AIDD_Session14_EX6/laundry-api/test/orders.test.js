const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

test('GET /orders/3 trả đơn của chị Hoa', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/orders/3');
  await app.close();
  assert.equal(r.status, 200);
  assert.equal(r.body.customer_name, 'Lê Thị Hoa');
  assert.equal(r.body.status, 'returned');
});

test('POST /orders/5/return: đơn đang giặt chuyển sang đã trả', async () => {
  const app = await startApp({ now: '2026-12-21 10:00:00' });
  const r = await app.call('POST', '/orders/5/return');
  await app.close();
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'returned');
});

test('POST /orders/5/return hai lần thì lần sau 409', async () => {
  const app = await startApp({ now: '2026-12-21 10:00:00' });
  await app.call('POST', '/orders/5/return');
  const r = await app.call('POST', '/orders/5/return');
  await app.close();
  assert.equal(r.status, 409);
  assert.equal(r.body.error.code, 'ALREADY_RETURNED');
});
