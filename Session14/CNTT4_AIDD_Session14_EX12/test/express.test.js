// Change request: express orders (docs/change-request.md).
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {calculateTotal} from '../src/pricing.js';
import {createTempDir, newOrder, startServer} from './helpers.js';

function daysBetween(order) {
  return (Date.parse(order.pickupDate) - Date.parse(order.receivedDate)) / 86400000;
}

test('express orders: price, pickup date and input checks', async (t) => {
  const dir = createTempDir(t);
  const server = await startServer(join(dir, 'test.db'));
  try {
    for (const [service, weight, total] of [
      ['wash_dry', 3, 78000], ['wash_dry', 5, 117000], ['wash', 4.9, 95550], ['wash_iron', 5, 175500],
    ]) {
      await t.test(`express ${service} ${weight} kg costs ${total}, same-day pickup`, async () => {
        const {status, data} = await server.request('/api/orders', newOrder({service, weight, express: true}));
        assert.equal(status, 201);
        assert.equal(data.total, total);
        assert.equal(data.express, true);
        assert.equal(daysBetween(data), 0);
      });
    }

    for (const fields of [{}, {express: false}, {express: null}]) {
      await t.test(`${JSON.stringify(fields)} is a normal order, pickup after 2 days`, async () => {
        const {data} = await server.request('/api/orders', newOrder({service: 'wash_dry', weight: 3, ...fields}));
        assert.equal(data.total, 60000);
        assert.equal(data.express, false);
        assert.equal(daysBetween(data), 2);
      });
    }

    for (const express of ['false', 'true', 1]) {
      await t.test(`express ${JSON.stringify(express)} is rejected`, async () => {
        const {status} = await server.request('/api/orders', newOrder({express}));
        assert.equal(status, 400);
      });
    }

    await t.test('list and status change keep the express field', async () => {
      const {data: created} = await server.request('/api/orders', newOrder({express: true}));
      const {data: moved} = await server.request(`/api/orders/${created.id}/status`, {status: 'washing'});
      assert.equal(moved.express, true);
      const {data: list} = await server.request('/api/orders');
      assert.equal(list.find((order) => order.id === created.id).express, true);
    });

    await t.test('saved total equals the preview formula for every 0.1 kg step up to 12 kg', async () => {
      for (let tenths = 1; tenths <= 120; tenths++) {
        for (const express of [false, true]) {
          const weight = String(tenths / 10); // the form sends weight as text
          const {data} = await server.request('/api/orders', newOrder({service: 'wash_iron', weight, express}));
          assert.equal(data.total, calculateTotal('wash_iron', Number(weight), express));
        }
      }
    });
  } finally {
    await server.stop();
  }
});

test('a database from the old version keeps all rows and totals', async (t) => {
  const dbPath = join(createTempDir(t), 'old.db');
  const oldDb = new DatabaseSync(dbPath);
  oldDb.exec(`CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT, phone TEXT, service TEXT, weight REAL, total INTEGER,
    status TEXT, received_date TEXT, pickup_date TEXT, delivered_date TEXT
  )`);
  const insert = oldDb.prepare('INSERT INTO orders (customer,phone,service,weight,total,status,received_date,pickup_date,delivered_date) VALUES (?,?,?,?,?,?,?,?,?)');
  insert.run('Chị Hạnh', '0901000444', 'wash_dry', 5, 100000, 'received', '2026-04-20', '2026-04-22', null);
  insert.run('Anh Dũng', '0901000111', 'wash', 3, 45000, 'delivered', '2026-04-18', '2026-04-20', '2026-04-20');
  const before = oldDb.prepare('SELECT * FROM orders').all().map((row) => ({...row}));
  oldDb.close();

  // Start twice: the second start must not migrate again.
  for (let run = 0; run < 2; run++) {
    const server = await startServer(dbPath);
    const {data} = await server.request('/api/orders');
    await server.stop();
    assert.deepEqual(data.map((order) => order.express), [false, false]);
  }
  const newDb = new DatabaseSync(dbPath);
  const after = newDb.prepare('SELECT * FROM orders').all().map(({express, ...row}) => row);
  newDb.close();
  assert.deepEqual(after, before);
});
