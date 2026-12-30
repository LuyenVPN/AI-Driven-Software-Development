// Dựng repo todo-api có sẵn spec và plan mẫu "tìm kiếm và lọc" cho lab Session 12.
// Đứng ở thư mục chứa starter (ví dụ D:\aidd-s12) rồi gõ:
//
//   node starter/setup-repo.js                     dựng todo-api
//   node starter/setup-repo.js --name todo-api-2   dựng thêm một repo khác tên (làm lại khi lỡ hỏng)
//
// Repo có ba commit: "Điểm xuất phát: todo-api có AGENTS.md", "Spec: ..." và "Plan: ..." (bản mẫu trong
// starter/sample-plan). Tác giả và ngày cố định nên mã commit giống nhau trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const STARTER = __dirname;
const BASE_DIR = path.join(STARTER, 'todo-api-base');
const SAMPLE_DIR = path.join(STARTER, 'sample-plan');
const SPEC = 'docs/specs/search-and-filter.md';
const PLAN = 'docs/plans/search-and-filter.md';

const cliArgs = process.argv.slice(2);
const name = cliArgs[0] === '--name' && cliArgs[1] ? cliArgs[1] : 'todo-api';
const destination = path.resolve(path.dirname(STARTER), name);

function copyTree(source, to) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const a = path.join(source, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      copyTree(a, b);
    } else fs.copyFileSync(a, b);
  }
}

function git(args, person = 'Linh', email = 'linh@example.com', dateText = '2026-12-16T08:00:00+07:00') {
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: person, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: dateText,
    GIT_COMMITTER_NAME: person, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: dateText,
  };
  return execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.quotepath=false', ...args], {
    cwd: destination, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
}

if (fs.existsSync(destination)) {
  console.log(`Đã có ${destination}. Muốn dựng lại từ đầu thì đổi tên thư mục đó, hoặc dùng --name <tên khác>.`);
  process.exit(1);
}
fs.mkdirSync(destination, { recursive: true });
copyTree(BASE_DIR, destination);
git(['init', '-q', '-b', 'main']);
git(['config', 'core.autocrlf', 'false']);
git(['config', 'core.quotepath', 'false']);
git(['add', '-A']);
git(['commit', '-q', '-m', 'Điểm xuất phát: todo-api có AGENTS.md']);
for (const [file, title, gio] of [
  [SPEC, 'Spec: tìm kiếm và lọc GET /tasks', '10:00'],
  [PLAN, 'Plan: tìm kiếm và lọc GET /tasks', '10:30'],
]) {
  fs.mkdirSync(path.join(destination, path.dirname(file)), { recursive: true });
  fs.copyFileSync(path.join(SAMPLE_DIR, ...file.split('/')), path.join(destination, ...file.split('/')));
  git(['add', '-A']);
  git(['commit', '-q', '-m', title], 'Nam', 'nam@example.com', `2026-12-16T${gio}:00+07:00`);
}
console.log(`Đã dựng repo ${destination}`);
console.log(git(['log', '--oneline']).trim());

// Chạy thử lệnh kiểm của nhóm để biết repo chạy được trên máy này.
const namesCheck = spawnSync(process.execPath, [path.join('scripts', 'check-names.js')], { cwd: destination, encoding: 'utf8' });
const t = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], { cwd: destination, encoding: 'utf8' });
const m = /# tests (\d+)[\s\S]*?# pass (\d+)/.exec(t.stdout || '');
console.log(`${(namesCheck.stdout || '').trim() || 'Kiểm tên: không chạy được'} Test: ${m ? `${m[2]}/${m[1]} qua` : 'không chạy được'}.`);
