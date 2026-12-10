// Kiểm tra lệnh undone của Bài 3. Chạy trong thư mục todo-btvn:  node kiem_tra.js
// Mỗi tình huống chạy trong một thư mục tạm riêng, không đụng tới todos.json của bạn.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const TODO = path.join(__dirname, 'todo.js');

function moi() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-'));
  fs.copyFileSync(TODO, path.join(dir, 'todo.js'));
  const chay = (...args) => {
    const r = spawnSync('node', ['todo.js', ...args], { cwd: dir, encoding: 'utf8' });
    return { ma: r.status, ra: r.stdout.trim(), loi: r.stderr.trim() };
  };
  const du_lieu = () => {
    const f = path.join(dir, 'todos.json');
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  };
  return { chay, du_lieu };
}

const ca = [];
function kiem(ten, fn) { ca.push([ten, fn]); }

kiem('Lệnh cũ add / list / done vẫn chạy đúng', () => {
  const t = moi();
  const a = t.chay('add', 'Đặt phòng họp');
  const d = t.chay('done', '1');
  const l = t.chay('list');
  return a.ra === 'Đã thêm #1: Đặt phòng họp' && d.ra === 'Đã xong #1: Đặt phòng họp' && l.ra === '#1 [x] Đặt phòng họp';
});

kiem('undone mở lại việc đã xong, in "Đã mở lại #1: <tên việc>"', () => {
  const t = moi();
  t.chay('add', 'Đặt phòng họp'); t.chay('done', '1');
  const u = t.chay('undone', '1');
  return u.ma === 0 && u.ra === 'Đã mở lại #1: Đặt phòng họp';
});

kiem('Sau undone, list hiện lại [ ]', () => {
  const t = moi();
  t.chay('add', 'Đặt phòng họp'); t.chay('done', '1'); t.chay('undone', '1');
  return t.chay('list').ra === '#1 [ ] Đặt phòng họp';
});

kiem('undone chỉ đụng việc được chỉ định (việc khác giữ nguyên)', () => {
  const t = moi();
  t.chay('add', 'A'); t.chay('add', 'B'); t.chay('done', '1'); t.chay('done', '2');
  t.chay('undone', '2');
  return t.chay('list').ra === '#1 [x] A\n#2 [ ] B';
});

function loi(ten, ...args) {
  kiem(ten, () => {
    const t = moi();
    t.chay('add', 'A'); t.chay('done', '1'); t.chay('add', 'B');
    const truoc = t.du_lieu();
    const r = t.chay(...args);
    const mot_dong = r.loi.split('\n').filter(Boolean).length === 1;
    return r.ma === 1 && mot_dong && r.ra === '' && t.du_lieu() === truoc;
  });
}
loi('Số không có trong danh sách: một dòng lý do, mã thoát 1, dữ liệu giữ nguyên', 'undone', '99');
loi('Không phải số: một dòng lý do, mã thoát 1, dữ liệu giữ nguyên', 'undone', 'abc');
loi('Thiếu số: một dòng lý do, mã thoát 1, dữ liệu giữ nguyên', 'undone');
loi('Việc chưa xong (#2): một dòng lý do, mã thoát 1, dữ liệu giữ nguyên', 'undone', '2');

let dat = 0;
ca.forEach(([ten, fn], i) => {
  let ok = false;
  try { ok = fn(); } catch { ok = false; }
  if (ok) dat += 1;
  console.log(`${ok ? 'ĐẠT ' : 'HỎNG'} ${i + 1}. ${ten}`);
});
console.log(`\n${dat}/${ca.length} tình huống đạt.`);
process.exit(dat === ca.length ? 0 : 1);
