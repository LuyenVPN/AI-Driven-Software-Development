// Kiểm tra tính năng hạn của việc.  Chạy trong thư mục todo-btvn:
//   node kiem_tra.js        chạy tất cả các nhóm
//   node kiem_tra.js 1      chỉ nhóm 0 (lệnh cũ) và nhóm 1 (add có hạn)
//   node kiem_tra.js 2      nhóm 0, 1, 2
//   node kiem_tra.js 3      nhóm 0, 1, 2, 3 (tất cả)
// Mỗi tình huống chạy trong một thư mục tạm riêng, không đụng tới todos.json của bạn.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const TODO = path.join(__dirname, 'todo.js');
const CU = path.join(__dirname, 'mau_du_lieu', 'todos_cu.json');

function homNay() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function moi(duLieu) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-'));
  fs.copyFileSync(TODO, path.join(dir, 'todo.js'));
  if (duLieu) fs.writeFileSync(path.join(dir, 'todos.json'), duLieu);
  const chay = (...args) => {
    const r = spawnSync('node', ['todo.js', ...args], { cwd: dir, encoding: 'utf8' });
    return { ma: r.status, ra: r.stdout.trim(), loi: r.stderr.trim() };
  };
  const tho = () => {
    const f = path.join(dir, 'todos.json');
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  };
  const json = () => JSON.parse(tho());
  return { chay, tho, json };
}

const nhom = { 0: [], 1: [], 2: [], 3: [] };
const ten = { 0: 'Lệnh cũ giữ nguyên', 1: 'Bước 1: add có --han', 2: 'Bước 2: list hiện hạn', 3: 'Bước 3: lệnh due' };
const kiem = (n, mo_ta, fn) => nhom[n].push([mo_ta, fn]);
const motDong = s => s.split('\n').filter(Boolean).length === 1;

// ---- Nhóm 0: lệnh cũ
kiem(0, 'add, list, done chạy đúng như bản cũ', () => {
  const t = moi();
  const a = t.chay('add', 'Đặt phòng họp');
  const d = t.chay('done', '1');
  const l = t.chay('list');
  return a.ra === 'Đã thêm #1: Đặt phòng họp' && d.ra === 'Đã xong #1: Đặt phòng họp' && l.ra === '#1 [x] Đặt phòng họp';
});
kiem(0, 'add nhiều từ không có dấu nháy vẫn đủ tên', () => {
  const t = moi();
  t.chay('add', 'Gửi', 'lịch', 'demo');
  return t.chay('list').ra === '#1 [ ] Gửi lịch demo';
});
kiem(0, 'done với số không có: một dòng lý do, mã 1', () => {
  const t = moi();
  t.chay('add', 'A');
  const r = t.chay('done', '9');
  return r.ma === 1 && motDong(r.loi);
});

// ---- Nhóm 1: add có hạn
kiem(1, 'add ... --han ngày: in "Đã thêm #1: <tên> (hạn <ngày>)"', () => {
  const t = moi();
  const r = t.chay('add', 'Đặt phòng họp', '--han', '2026-12-20');
  return r.ma === 0 && r.ra === 'Đã thêm #1: Đặt phòng họp (hạn 2026-12-20)';
});
kiem(1, 'Tên nhiều từ không nháy + --han vẫn đủ tên', () => {
  const t = moi();
  const r = t.chay('add', 'Gửi', 'lịch', 'demo', '--han', '2026-12-21');
  return r.ra === 'Đã thêm #1: Gửi lịch demo (hạn 2026-12-21)';
});
kiem(1, 'Lưu trường due trong todos.json; việc không hạn không có due', () => {
  const t = moi();
  t.chay('add', 'A', '--han', '2026-12-20');
  t.chay('add', 'B');
  const ds = t.json().tasks;
  return ds[0].due === '2026-12-20' && !('due' in ds[1]);
});
kiem(1, 'add không --han in như cũ', () => {
  const t = moi();
  return t.chay('add', 'A').ra === 'Đã thêm #1: A';
});
function loiAdd(mo_ta, ...args) {
  kiem(1, mo_ta, () => {
    const t = moi();
    t.chay('add', 'Việc có sẵn');
    const truoc = t.tho();
    const r = t.chay('add', ...args);
    return r.ma === 1 && motDong(r.loi) && r.ra === '' && t.tho() === truoc;
  });
}
loiAdd('Ngày sai định dạng: một dòng lý do, mã 1, dữ liệu giữ nguyên', 'A', '--han', '20-12-2026');
loiAdd('Ngày không có thật (2026-02-30): một dòng lý do, mã 1, dữ liệu giữ nguyên', 'A', '--han', '2026-02-30');
loiAdd('Thiếu giá trị sau --han: một dòng lý do, mã 1, dữ liệu giữ nguyên', 'A', '--han');

// ---- Nhóm 2: list hiện hạn
kiem(2, 'list hiện "(hạn <ngày>)" cho việc có hạn, việc không hạn giữ nguyên', () => {
  const t = moi();
  t.chay('add', 'A', '--han', '2026-12-20');
  t.chay('add', 'B');
  return t.chay('list').ra === '#1 [ ] A (hạn 2026-12-20)\n#2 [ ] B';
});
kiem(2, 'Việc đã xong vẫn hiện hạn: "#1 [x] A (hạn ...)"', () => {
  const t = moi();
  t.chay('add', 'A', '--han', '2026-12-20');
  t.chay('done', '1');
  return t.chay('list').ra === '#1 [x] A (hạn 2026-12-20)';
});
kiem(2, 'Dữ liệu cũ (không có trường due) vẫn in đúng, không sập', () => {
  const t = moi(fs.readFileSync(CU, 'utf8'));
  const r = t.chay('list');
  return r.ma === 0 && r.ra === '#1 [ ] Đặt phòng họp\n#2 [x] Gửi lịch demo\n#3 [ ] Soát lại báo cáo tuần';
});
kiem(2, 'done trên dữ liệu có hạn không làm mất hạn', () => {
  const t = moi();
  t.chay('add', 'A', '--han', '2026-12-20');
  t.chay('done', '1');
  return t.json().tasks[0].due === '2026-12-20';
});

// ---- Nhóm 3: due
function duLieuDue() {
  const t = moi();
  t.chay('add', 'Nộp báo cáo', '--han', '2026-12-18');
  t.chay('add', 'Họp nhóm', '--han', '2026-12-20');
  t.chay('add', 'Việc không hạn');
  t.chay('add', 'Đặt vé', '--han', '2026-12-18');
  t.chay('add', 'Việc xa', '--han', '2026-12-30');
  t.chay('add', 'Việc đã xong', '--han', '2026-12-15');
  t.chay('done', '6');
  return t;
}
kiem(3, 'due <ngày>: chỉ chưa xong, có hạn, hạn <= ngày; xếp hạn tăng, cùng hạn thì số nhỏ trước; đánh dấu quá hạn', () => {
  const t = duLieuDue();
  const r = t.chay('due', '2026-12-20');
  return r.ma === 0 && r.ra === [
    '#1 [ ] Nộp báo cáo (hạn 2026-12-18, quá hạn)',
    '#4 [ ] Đặt vé (hạn 2026-12-18, quá hạn)',
    '#2 [ ] Họp nhóm (hạn 2026-12-20)',
  ].join('\n');
});
kiem(3, 'due: loại việc đã xong và việc không có hạn', () => {
  const r = duLieuDue().chay('due', '2026-12-31');
  return !r.ra.includes('Việc đã xong') && !r.ra.includes('Việc không hạn') && r.ra.includes('Việc xa');
});
kiem(3, 'due: không có việc nào thì in "Không có việc đến hạn." và mã 0', () => {
  const t = moi();
  t.chay('add', 'A', '--han', '2026-12-30');
  const r = t.chay('due', '2026-12-01');
  return r.ma === 0 && r.ra === 'Không có việc đến hạn.';
});
kiem(3, 'due không đưa ngày: dùng ngày hôm nay của máy', () => {
  const t = moi();
  t.chay('add', 'Hôm nay', '--han', homNay());
  t.chay('add', 'Xa lắm', '--han', '2999-01-01');
  const r = t.chay('due');
  return r.ma === 0 && r.ra === `#1 [ ] Hôm nay (hạn ${homNay()})`;
});
kiem(3, 'due ngày sai: một dòng lý do, mã 1', () => {
  const t = moi();
  t.chay('add', 'A', '--han', '2026-12-20');
  const a = t.chay('due', '2026-13-40');
  const b = t.chay('due', 'abc');
  return a.ma === 1 && motDong(a.loi) && b.ma === 1 && motDong(b.loi);
});
kiem(3, 'due chỉ đọc: todos.json không đổi', () => {
  const t = duLieuDue();
  const truoc = t.tho();
  t.chay('due', '2026-12-31');
  return t.tho() === truoc;
});

// ---- chạy
const toiDa = process.argv[2] === undefined ? 3 : Number(process.argv[2]);
let tong = 0; let dat = 0;
for (let n = 0; n <= toiDa; n += 1) {
  console.log(`\n${ten[n]}`);
  nhom[n].forEach(([mo_ta, fn]) => {
    let ok = false;
    try { ok = fn(); } catch { ok = false; }
    tong += 1; if (ok) dat += 1;
    console.log(`  ${ok ? 'ĐẠT ' : 'HỎNG'} ${mo_ta}`);
  });
}
console.log(`\n${dat}/${tong} tình huống đạt.`);
process.exit(dat === tong ? 0 : 1);
