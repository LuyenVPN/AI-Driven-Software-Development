// Mở cơ sở dữ liệu SQLite (node:sqlite có sẵn trong Node 22, không cần cài gói) và nạp dữ liệu mẫu.
const fs = require('node:fs');
const path = require('node:path');

// node:sqlite còn là tính năng thử nghiệm của Node 22: bỏ riêng dòng cảnh báo của nó cho log gọn.
const emitWarning = process.emitWarning;
process.emitWarning = function (warning, ...rest) {
  if (String(warning).includes('SQLite')) return;
  return emitWarning.call(process, warning, ...rest);
};
const { DatabaseSync } = require('node:sqlite');

const SAMPLE_DATA_FILE = path.join(__dirname, '..', 'data', 'sample-data.json');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  member INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  service TEXT NOT NULL,
  kg REAL,
  item_count INTEGER,
  rush INTEGER NOT NULL DEFAULT 0,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL,
  received_at TEXT NOT NULL,
  returned_at TEXT
);
CREATE TABLE IF NOT EXISTS settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL
);`;

// openDb() mở cơ sở dữ liệu trong bộ nhớ (mặc định) hoặc tệp LAUNDRY_API_DB; bảng trống thì nạp dữ liệu.
function openDb({ file = process.env.LAUNDRY_API_DB || ':memory:', data = null } = {}) {
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  if (db.prepare('SELECT COUNT(*) AS n FROM customers').get().n === 0) {
    loadData(db, data || JSON.parse(fs.readFileSync(SAMPLE_DATA_FILE, 'utf8')));
  }
  return db;
}

function loadData(db, data) {
  const insertCustomer = db.prepare('INSERT INTO customers (id, name, phone, member) VALUES (?, ?, ?, ?)');
  for (const k of data.customers || []) insertCustomer.run(k.id, k.name, k.phone, k.member ? 1 : 0);
  const insertOrder = db.prepare(`INSERT INTO orders (id, customer_id, service, kg, item_count, rush, amount, status, received_at, returned_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const d of data.orders || []) {
    insertOrder.run(d.id, d.customer_id, d.service, d.kg ?? null, d.item_count ?? null, d.rush ? 1 : 0, d.amount, d.status, d.received_at, d.returned_at ?? null);
  }
  const insertSetting = db.prepare('INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)');
  for (const [key, value] of Object.entries(data.settings || {})) insertSetting.run(key, value);
}

module.exports = { openDb };
