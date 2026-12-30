import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('Weekly booking conflicts', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(() => server.stop());

  const book = (overrides) =>
    server.api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Hà',
        title: 'Lịch lặp',
        startTime: '09:00',
        endTime: '10:00',
        ...overrides,
      }),
    });
  const activeOn = async (roomId, date) =>
    (await server.api('/api/bookings')).body.filter(
      (b) => b.roomId === roomId && b.date === date && b.status === 'booked',
    );

  it('asks first when a later week is taken, then books only the free weeks', async () => {
    assert.equal((await book({owner: 'Minh', title: 'Lịch lẻ', date: '2031-03-31'})).status, 201);
    const series = {date: '2031-03-24', repeatWeekly: true, weeks: 4};

    const asked = await book(series);
    assert.equal(asked.status, 409);
    assert.equal(asked.body.partialConflict, true);
    assert.deepEqual(asked.body.conflictDates, ['2031-03-31']);
    assert.deepEqual(asked.body.availableDates, ['2031-03-24', '2031-04-07', '2031-04-14']);
    assert.equal((await activeOn(1, '2031-03-24')).length, 0);

    const accepted = await book({...series, skipConflicts: true});
    assert.equal(accepted.status, 201);
    assert.deepEqual(accepted.body.dates, ['2031-03-24', '2031-04-07', '2031-04-14']);
    const taken = await activeOn(1, '2031-03-31');
    assert.deepEqual(taken.map((b) => b.title), ['Lịch lẻ']);
  });

  it('reports only the first week when only the first week is taken', async () => {
    assert.equal((await book({roomId: 2, title: 'Lịch lẻ', date: '2031-03-24'})).status, 201);

    const asked = await book({roomId: 2, date: '2031-03-24', repeatWeekly: true, weeks: 3});
    assert.equal(asked.status, 409);
    assert.equal(asked.body.partialConflict, true);
    assert.deepEqual(asked.body.conflictDates, ['2031-03-24']);
    assert.deepEqual(asked.body.availableDates, ['2031-03-31', '2031-04-07']);
  });
});
