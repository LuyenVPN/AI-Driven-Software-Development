// Kiểm tra máy của bạn đã sẵn sàng làm bài chưa.  Chạy:  node kiem_moi_truong.js
const { spawnSync } = require('node:child_process');

function chay(lenh, args) {
  const r = spawnSync(lenh, args, { encoding: 'utf8', shell: process.platform === 'win32' });
  return { ok: r.status === 0, ra: (r.stdout || '').trim() };
}

let hong = 0;
function ghi(dat, viec, goiY) {
  console.log(`${dat ? 'ĐẠT ' : 'HỎNG'} ${viec}`);
  if (!dat) { hong += 1; console.log(`     -> ${goiY}`); }
}

const phienBan = Number(process.versions.node.split('.')[0]);
ghi(phienBan >= 22, `Node từ 22 trở lên (đang là ${process.versions.node})`, 'Cài Node 22 hoặc mới hơn từ nodejs.org rồi mở lại terminal (xem CAI_DAT.md).');

const git = chay('git', ['--version']);
ghi(git.ok, `Có Git (${git.ra || 'không thấy'})`, 'Cài Git từ git-scm.com rồi mở lại terminal (xem CAI_DAT.md).');

if (git.ok) {
  const ten = chay('git', ['config', 'user.name']);
  const mail = chay('git', ['config', 'user.email']);
  ghi(ten.ok && ten.ra !== '', 'Git đã có tên (user.name)', 'Chạy: git config --global user.name "Họ và tên của bạn"');
  ghi(mail.ok && mail.ra !== '', 'Git đã có email (user.email)', 'Chạy: git config --global user.email "email-cua-ban@example.com"');
}

console.log(hong === 0 ? '\nMáy đã sẵn sàng.' : `\nCòn ${hong} mục cần xử lý trước khi làm Bài 3 và Bài 5.`);
console.log('Antigravity cần cài và đăng nhập riêng (xem CAI_DAT.md); công cụ này không kiểm được.');
process.exit(hong === 0 ? 0 : 1);
