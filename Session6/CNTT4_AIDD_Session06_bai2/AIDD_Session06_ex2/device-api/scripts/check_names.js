// Kiểm tên theo quy ước của nhóm: tên tệp, đường dẫn route, tên hàm xử lý route.
// Chạy: node scripts/check_names.js (npm run check gọi sau khi chạy test). Sai thì in từng chỗ, mã thoát 1.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const FILE_NAME = /^[a-z0-9]+(_[a-z0-9]+)*(\.test)?\.js$/;
const ROUTE_SEGMENT = /^([a-z0-9]+(-[a-z0-9]+)*|:[a-z]+)$/;
const problems = [];

function listJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...listJsFiles(p));
    else if (entry.name.endsWith('.js')) out.push(p);
  }
  return out;
}

const files = [...listJsFiles('src'), ...listJsFiles('test')];
for (const p of files) {
  if (!FILE_NAME.test(path.basename(p))) problems.push(`Sai tên tệp: ${p} (chữ thường, nối bằng dấu _)`);
}

const { routes } = require(path.join(ROOT, 'src', 'server.js'));
for (const r of routes) {
  const segments = r.path.split('/').filter(Boolean);
  if (!segments.every((s) => ROUTE_SEGMENT.test(s))) problems.push(`Sai đường dẫn route: ${r.method} ${r.path} (chữ thường, nối bằng dấu -)`);
  const name = r.handler && r.handler.name;
  if (!/^on[A-Z]/.test(name || '')) problems.push(`Sai tên hàm xử lý: ${name || '(không có)'} cho ${r.method} ${r.path} (bắt đầu bằng on)`);
}

if (problems.length) {
  for (const s of problems) console.log(s);
  console.log(`Kiểm tên: ${problems.length} chỗ sai.`);
  process.exit(1);
}
console.log(`Kiểm tên: đạt (${files.length} tệp, ${routes.length} route).`);
