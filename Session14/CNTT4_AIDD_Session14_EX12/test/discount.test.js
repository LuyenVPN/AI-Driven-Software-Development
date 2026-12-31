// Ticket #7: orders of exactly 5 kg must get the 10% discount (docs/bug-ticket.md).
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {after, before, test} from 'node:test';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {newOrder, startServer} from './helpers.js';

const dir = mkdtempSync(join(tmpdir(), 'laundry-shop-'));
let server;
before(async () => { server = await startServer(join(dir, 'test.db')); });
after(async () => {
  await server?.stop();
  rmSync(dir, {recursive: true, force: true, maxRetries: 5});
});

const cases = [
  ['wash', 4.9, 73500], ['wash', 5, 67500], ['wash', 5.1, 68850],
  ['wash_dry', 4.9, 98000], ['wash_dry', 5, 90000], ['wash_dry', 7, 126000],
  ['wash_iron', 4.9, 147000], ['wash_iron', 5, 135000], ['wash_iron', 10, 270000],
];
for (const [service, weight, total] of cases) {
  test(`${service} ${weight} kg costs ${total}`, async () => {
    const {status, data} = await server.request('/api/orders', newOrder({service, weight}));
    assert.equal(status, 201);
    assert.equal(data.total, total);
  });
}
