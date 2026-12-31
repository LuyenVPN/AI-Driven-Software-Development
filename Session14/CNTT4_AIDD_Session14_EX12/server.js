// server tiem giat - dung chay la duoc
import {createServer} from 'node:http';
import {existsSync, readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {calculateTotal} from './src/pricing.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const PORT = process.env.PORT || 4310;
const db = new DatabaseSync(process.env.DB_PATH || join(root, 'shop.db'));

db.exec(`CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer TEXT, phone TEXT, service TEXT, weight REAL, total INTEGER,
  status TEXT, received_date TEXT, pickup_date TEXT, delivered_date TEXT,
  express INTEGER NOT NULL DEFAULT 0
)`);

// Databases created before express orders existed: add the column, keep every row and its total.
const hasExpressColumn = db.prepare('PRAGMA table_info(orders)').all().some((column) => column.name === 'express');
if (!hasExpressColumn) db.exec('ALTER TABLE orders ADD COLUMN express INTEGER NOT NULL DEFAULT 0');

function day(n) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

if (db.prepare('SELECT COUNT(*) AS c FROM orders').get().c == 0) {
  var ins = db.prepare('INSERT INTO orders (customer,phone,service,weight,total,status,received_date,pickup_date,delivered_date) VALUES (?,?,?,?,?,?,?,?,?)');
  ins.run('Anh Dũng', '0901000111', 'wash', 3, 45000, 'delivered', day(-2), day(0), day(0));
  ins.run('Chị Mai', '0901000222', 'wash_iron', 2, 60000, 'ready', day(-2), day(0), null);
  ins.run('Bác Tâm', '0901000333', 'wash_dry', 7, 126000, 'washing', day(-1), day(1), null);
  ins.run('Chị Hạnh', '0901000444', 'wash_dry', 5, 100000, 'received', day(0), day(2), null);
}

function send(res, code, data) {
  res.writeHead(code, {'content-type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(data));
}

function toJson(r) {
  return {id: r.id, customer: r.customer, phone: r.phone, service: r.service, weight: r.weight, total: r.total,
    status: r.status, receivedDate: r.received_date, pickupDate: r.pickup_date, deliveredDate: r.delivered_date,
    express: r.express === 1};
}

function body(req) {
  return new Promise((ok) => {
    var s = '';
    req.on('data', (c) => (s += c));
    req.on('end', () => {
      try { ok(JSON.parse(s) || {}); } catch (e) { ok({}); }
    });
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const path = url.pathname;

  if (path == '/api/orders' && req.method == 'GET') {
    var rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
    var q = (url.searchParams.get('q') || '').toLowerCase();
    var st = url.searchParams.get('status');
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      if (q && rows[i].customer.toLowerCase().indexOf(q) < 0 && rows[i].phone.indexOf(q) < 0) continue;
      if (st && rows[i].status != st) continue;
      out.push(toJson(rows[i]));
    }
    return send(res, 200, out);
  }

  if (path == '/api/orders' && req.method == 'POST') {
    var b = await body(req);
    if (!b.customer || !String(b.customer).trim()) return send(res, 400, {error: 'Thiếu tên khách'});
    if (!/^0\d{9}$/.test(b.phone || '')) return send(res, 400, {error: 'Số điện thoại phải có 10 số, bắt đầu bằng 0'});
    if (['wash', 'wash_dry', 'wash_iron'].indexOf(b.service) < 0) return send(res, 400, {error: 'Chưa chọn dịch vụ'});
    var w = Number(b.weight);
    if (!(w > 0 && w <= 100)) return send(res, 400, {error: 'Số kg không hợp lệ'});
    const express = b.express ?? false;
    if (typeof express !== 'boolean') return send(res, 400, {error: 'Giặt gấp phải là true hoặc false'});
    var info = db.prepare('INSERT INTO orders (customer,phone,service,weight,total,status,received_date,pickup_date,delivered_date,express) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .run(String(b.customer).trim(), b.phone, b.service, w, calculateTotal(b.service, w, express), 'received', day(0), express ? day(0) : day(2), null, express ? 1 : 0);
    return send(res, 201, toJson(db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid)));
  }

  var m = path.match(/^\/api\/orders\/(\d+)\/status$/);
  if (m && req.method == 'POST') {
    var b2 = await body(req);
    var o = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(m[1]));
    if (!o) return send(res, 404, {error: 'Không có phiếu này'});
    var okay = false;
    if (o.status == 'received' && (b2.status == 'washing' || b2.status == 'cancelled')) okay = true;
    if (o.status == 'washing' && b2.status == 'ready') okay = true;
    if (o.status == 'ready' && b2.status == 'delivered') okay = true;
    if (!okay) return send(res, 409, {error: 'Không chuyển được trạng thái'});
    db.prepare('UPDATE orders SET status = ?, delivered_date = ? WHERE id = ?')
      .run(b2.status, b2.status == 'delivered' ? day(0) : null, o.id);
    return send(res, 200, toJson(db.prepare('SELECT * FROM orders WHERE id = ?').get(o.id)));
  }

  if (path == '/api/report' && req.method == 'GET') {
    var d = url.searchParams.get('date') || day(0);
    var list = db.prepare("SELECT * FROM orders WHERE status = 'delivered' AND delivered_date = ?").all(d);
    var sum = 0;
    list.forEach((x) => (sum += x.total));
    return send(res, 200, {date: d, count: list.length, revenue: sum});
  }

  /* xuat csv - bo roi
  if (path == '/api/export') { ... }
  */

  if (path.startsWith('/api/')) return send(res, 404, {error: 'Không tìm thấy'});

  // file tinh
  var file = path == '/' ? 'index.html' : path.slice(1);
  if (file.indexOf('..') >= 0) return send(res, 403, {error: 'no'});
  var full = join(root, 'dist', file);
  if (!existsSync(full)) {
    res.writeHead(404, {'content-type': 'text/plain; charset=utf-8'});
    return res.end('Chưa có giao diện. Chạy npm run build trước.');
  }
  var types = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css'};
  res.writeHead(200, {'content-type': types[extname(full)] || 'application/octet-stream'});
  res.end(readFileSync(full));
});

server.listen(PORT, () => console.log('Dang chay o http://localhost:' + PORT));
