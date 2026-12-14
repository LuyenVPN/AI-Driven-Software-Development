const test = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./start_server');

let api;
test.before(async () => { api = await startServer(); });
test.after(() => api.close());

test('GET /devices/checkList trả trạng thái từng mã, xếp theo mã', async () => {
  const body = await (await fetch(`${api.base}/devices/checkList?codes=lt-10,%20mc-1%20,LT-2,xx-9`)).json();
  assert.deepStrictEqual(body.data.map((d) => [d.code, d.status]),
    [['LT-2', 'free'], ['LT-10', 'borrowed'], ['MC-1', 'borrowed'], ['XX-9', 'unknown']]);
});

test('GET /devices/checkList ghi người đang mượn', async () => {
  const body = await (await fetch(`${api.base}/devices/checkList?codes=mc-1`)).json();
  assert.deepStrictEqual(body.data[0], { code: 'MC-1', name: 'Máy chiếu Epson', status: 'borrowed', borrower: 'Bình' });
});
