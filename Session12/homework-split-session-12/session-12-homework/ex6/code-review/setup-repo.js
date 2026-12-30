// Dựng repo todo-sx cho bài phản biện. Đứng trong thư mục code-review rồi gõ:  node setup-repo.js
// Repo có 9 commit: todo-api có AGENTS.md; spec và plan "sắp xếp danh sách việc" đã duyệt; rồi ba vòng
// "Test k" (Nam viết test trước) và "Task k" (agent viết mã, Hà commit), xem nam-request.txt, agent-session.txt.
// Tác giả và ngày cố định nên mã commit giống nhau trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const day = __dirname;
const source = path.join(day, 'source');
const original = path.join(day, '..', 'starter', 'todo-api-base');
const destination = path.resolve(process.argv[2] || path.join(day, 'todo-sx'));
if (fs.existsSync(destination)) {
  console.log(`Đã có ${destination}. Muốn dựng lại từ đầu thì đổi tên hoặc xóa thư mục đó trước.`);
  process.exit(1);
}

function copyTree(a, b) {
  for (const entry of fs.readdirSync(a, { withFileTypes: true })) {
    const x = path.join(a, entry.name);
    const y = path.join(b, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(y, { recursive: true });
      copyTree(x, y);
    } else fs.copyFileSync(x, y);
  }
}

const EMAIL_BY_PERSON = { Linh: 'linh@example.com', Nam: 'nam@example.com', 'Hà': 'ha@example.com' };
function git(args, person, dateText) {
  const env = { ...process.env };
  if (person) {
    Object.assign(env, {
      GIT_AUTHOR_NAME: person, GIT_AUTHOR_EMAIL: EMAIL_BY_PERSON[person], GIT_AUTHOR_DATE: dateText,
      GIT_COMMITTER_NAME: person, GIT_COMMITTER_EMAIL: EMAIL_BY_PERSON[person], GIT_COMMITTER_DATE: dateText,
    });
  }
  return execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.quotepath=false', ...args], {
    cwd: destination, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
}
function commit(title, person, dateText, ...dir) {
  for (const t of dir) copyTree(t, destination);
  git(['add', '-A']);
  git(['commit', '-q', '-m', title], person, dateText);
}

fs.mkdirSync(destination, { recursive: true });
git(['init', '-q', '-b', 'main']);
git(['config', 'core.autocrlf', 'false']);
git(['config', 'core.quotepath', 'false']);
commit('Chuẩn bị: todo-api có AGENTS.md', 'Linh', '2026-12-16T08:00:00+07:00', original);

const SPEC = path.join('docs', 'specs', 'sort.md');
const PLAN = path.join('docs', 'plans', 'sort.md');
for (const [file, title, gio] of [[SPEC, 'Spec: sắp xếp danh sách việc (đã duyệt)', '16:00'], [PLAN, 'Plan: sắp xếp danh sách việc (đã duyệt)', '16:30']]) {
  fs.mkdirSync(path.join(destination, path.dirname(file)), { recursive: true });
  fs.copyFileSync(path.join(source, file), path.join(destination, file));
  git(['add', '-A']);
  git(['commit', '-q', '-m', title], 'Nam', `2026-12-16T${gio}:00+07:00`);
}

const TITLES = ['', 'so sánh theo hạn', 'đọc tham số sort', 'so sánh theo tên'];
for (const k of [1, 2, 3]) {
  commit(`Test ${k}: ${TITLES[k]}`, 'Nam', `2026-12-17T0${7 + k}:00:00+07:00`, path.join(source, 'nam', `test${k}`));
  commit(`Task ${k}: ${TITLES[k]}`, 'Hà', `2026-12-17T0${7 + k}:30:00+07:00`, path.join(source, 'agent', `task${k}`));
}

console.log(`Đã dựng repo ${destination}`);
console.log(git(['log', '--oneline']).trim());
