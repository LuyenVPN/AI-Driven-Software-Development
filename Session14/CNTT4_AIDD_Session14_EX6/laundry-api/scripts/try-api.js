// Gọi thử API trên dữ liệu mẫu nạp vào bộ nhớ: không mở cổng cố định, không ghi đĩa, không đụng data/.
//
//   node scripts/try-api.js GET /orders/3
//   node scripts/try-api.js POST /orders phone=0900000101 service=wash_dry kg=3.5
//   node scripts/try-api.js POST /orders/5/return + GET /orders/5       nhiều lời gọi trên cùng dữ liệu, ngăn bằng dấu +
//   LAUNDRY_API_NOW="2026-12-21 19:40:00" node scripts/try-api.js POST /orders/5/return    đặt giờ hiện tại
//
// Thân yêu cầu: các cặp name=giá_trị (số, true, false, null được đổi kiểu).
const { openDb } = require('../src/db');
const { createApp } = require('../src/server');

function toValue(text) {
  // Số có số 0 ở đầu (số điện thoại 0900...) giữ nguyên là chuỗi.
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(text)) return Number(text);
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text === 'null') return null;
  return text;
}

// Git Bash đổi "/orders/3" thành "C:/Program Files/Git/orders/3": lấy lại phần sau thư mục Git.
function urlPath(raw) {
  let p = raw || '';
  const msys = /^[A-Za-z]:[\\/].*?[\\/]Git(?=[\\/])/i.exec(p);
  if (msys) p = p.slice(msys[0].length).replace(/\\/g, '/');
  return p.startsWith('/') ? p : `/${p}`;
}

const calls = [[]];
for (const a of process.argv.slice(2)) {
  if (a === '+') calls.push([]);
  else calls[calls.length - 1].push(a);
}
if (calls.some(g => g.length < 2)) {
  console.log('Cách dùng: node scripts/try-api.js <GET|POST> </đường/dẫn> [name=giá_trị ...] [+ <GET|POST> </đường/dẫn> ...]');
  process.exit(2);
}

(async () => {
  const server = createApp({ db: openDb({ file: ':memory:' }) });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const [method, raw, ...pairs] of calls) {
      let body;
      if (pairs.length) {
        const obj = {};
        for (const c of pairs) {
          const at = c.indexOf('=');
          if (at < 1) throw new Error(`Không hiểu "${c}": viết name=giá_trị.`);
          obj[c.slice(0, at)] = toValue(c.slice(at + 1));
        }
        body = JSON.stringify(obj);
      }
      const p = urlPath(raw);
      const res = await fetch(base + p, {
        method: method.toUpperCase(),
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body,
      });
      const text = await res.text();
      console.log(`${method.toUpperCase()} ${p} -> ${res.status}`);
      console.log(text ? JSON.stringify(JSON.parse(text), null, 2) : '(không có thân)');
    }
  } finally {
    server.close();
  }
})().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
