// Kiểm máy của bạn đã sẵn sàng làm bài tập Session 12 chưa.  Chạy:  node check-environment.js
const { spawnSync } = require('node:child_process');

function runCommand(command, args) {
  const r = spawnSync(command, args, { encoding: 'utf8', shell: process.platform === 'win32' });
  return { ok: r.status === 0, output: (r.stdout || '').trim() };
}

let problems = 0;
function report(passed, item, hint) {
  console.log(`${passed ? 'ĐẠT ' : 'HỎNG'} ${item}`);
  if (!passed) { problems += 1; console.log(`     -> ${hint}`); }
}

const nodeMajor = Number(process.versions.node.split('.')[0]);
report(nodeMajor >= 22, `Node từ 22 trở lên (đang là ${process.versions.node})`, 'Cài Node 22 hoặc mới hơn từ nodejs.org rồi mở lại terminal (xem SETUP.md).');

const git = runCommand('git', ['--version']);
report(git.ok, `Có Git (${git.output || 'không thấy'})`, 'Cài Git từ git-scm.com rồi mở lại terminal (xem SETUP.md).');
if (git.ok) {
  const name = runCommand('git', ['config', 'user.name']);
  const email = runCommand('git', ['config', 'user.email']);
  report(name.ok && name.output !== '', 'Git đã có tên (user.name)', 'Chạy: git config --global user.name "Họ và tên của bạn"');
  report(email.ok && email.output !== '', 'Git đã có email (user.email)', 'Chạy: git config --global user.email "email-cua-ban@example.com"');
}

// Python chỉ cần cho Bài 4 và Bài 5 (công cụ tự kiểm check.py).
const python = runCommand('python', ['--version']);
const python3 = python.ok ? python : runCommand('python3', ['--version']);
const version = /(\d+)\.(\d+)/.exec(python3.output || '');
const pythonOk = python3.ok && version && (Number(version[1]) > 3 || (Number(version[1]) === 3 && Number(version[2]) >= 10));
report(pythonOk, `Có Python từ 3.10 (${python3.output || 'không thấy'}), chỉ cần cho Bài 4 và Bài 5`, 'Cài Python 3.10 trở lên từ python.org (Windows: chọn "Add python.exe to PATH") rồi mở lại terminal.');

console.log(problems === 0 ? '\nMáy đã sẵn sàng.' : `\nCòn ${problems} mục cần xử lý (xem gợi ý ở trên).`);
console.log('Antigravity IDE cần cài và đăng nhập riêng (chỉ Bài 3 và Bài 7 dùng agent); công cụ này không kiểm được.');
process.exit(problems === 0 ? 0 : 1);
