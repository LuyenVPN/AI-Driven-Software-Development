import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('Bookings are never deleted', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(() => server.stop());

  it('refuses DELETE and keeps every row', async () => {
    const before = (await server.api('/api/bookings')).body;
    assert.ok(before.length > 0);

    const res = await server.api(`/api/bookings/${before[0].id}`, {method: 'DELETE'});
    assert.equal(res.status, 404);
    assert.deepEqual((await server.api('/api/bookings')).body, before);
  });
});
