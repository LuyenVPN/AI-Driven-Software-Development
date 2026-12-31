const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

test('doanh thu 01/12 đến 10/12: ba đơn đã trả', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/reports/revenue?from=2026-12-01&to=2026-12-10');
  await app.close();
  assert.equal(r.status, 200);
  assert.equal(r.body.order_count, 3);
  assert.equal(r.body.total_amount, 179000);
});

test('doanh thu: ngày sai thì 400', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/reports/revenue?from=2026-12-01&to=2026-13-01');
  await app.close();
  assert.equal(r.status, 400);
  assert.equal(r.body.error.code, 'INVALID_DATE');
});
