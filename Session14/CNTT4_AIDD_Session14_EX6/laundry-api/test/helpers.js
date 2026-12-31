// Hỗ trợ cho các tệp test: chạy app trên cổng ngẫu nhiên với cơ sở dữ liệu trong bộ nhớ, không đụng data/.
const { openDb } = require('../src/db');
const { createApp } = require('../src/server');

// startApp({ data, now }) -> { call(method, path, body), db, close() }
// data: { customers, orders, settings } thay cho dữ liệu mẫu; now: giờ hiện tại "YYYY-MM-DD HH:MM:SS".
async function startApp({ data = null, now = null } = {}) {
  if (now) process.env.LAUNDRY_API_NOW = now;
  else delete process.env.LAUNDRY_API_NOW;
  const db = openDb({ file: ':memory:', data });
  const server = createApp({ db });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    db,
    async call(method, urlPath, body) {
      const res = await fetch(base + urlPath, {
        method,
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await res.text();
      return { status: res.status, body: text ? JSON.parse(text) : null };
    },
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

module.exports = { startApp };
