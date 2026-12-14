const test = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./start_server');

let api;
test.before(async () => { api = await startServer(); });
test.after(() => api.close());

test('GET /devices trả 7 thiết bị, xếp theo mã', async () => {
  const body = await (await fetch(`${api.base}/devices`)).json();
  assert.strictEqual(body.ok, true);
  assert.deepStrictEqual(body.data.map((d) => d.code), ['LT-1', 'LT-2', 'LT-10', 'MC-1', 'MC-2', 'MIC-1', 'WC-1']);
});

test('GET /devices?borrower= nam lọc theo người mượn', async () => {
  const body = await (await fetch(`${api.base}/devices?borrower=%20nam%20`)).json();
  assert.deepStrictEqual(body.data.map((d) => d.code), ['LT-1']);
});

test('GET /devices/lt-10 nhận mã chữ thường', async () => {
  const body = await (await fetch(`${api.base}/devices/lt-10`)).json();
  assert.strictEqual(body.data.name, 'Laptop HP 10');
});

test('GET /devices/XX-9 trả lỗi 404 đúng khuôn', async () => {
  const res = await fetch(`${api.base}/devices/XX-9`);
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(await res.json(), { ok: false, code: 'DEVICE_NOT_FOUND', message: 'Không có thiết bị XX-9' });
});

test('POST /devices/MC-1/borrow khi đang có người mượn trả 409', async () => {
  const res = await fetch(`${api.base}/devices/MC-1/borrow`, { method: 'POST', body: JSON.stringify({ borrower: 'Nam' }) });
  assert.strictEqual(res.status, 409);
});

test('POST /devices/lt-2/borrow rồi trả lại', async () => {
  const b = await (await fetch(`${api.base}/devices/lt-2/borrow`, { method: 'POST', body: JSON.stringify({ borrower: 'Nam' }) })).json();
  assert.strictEqual(b.data.borrower, 'Nam');
  const r = await (await fetch(`${api.base}/devices/LT-2/return`, { method: 'POST' })).json();
  assert.strictEqual(r.data.borrower, null);
});
