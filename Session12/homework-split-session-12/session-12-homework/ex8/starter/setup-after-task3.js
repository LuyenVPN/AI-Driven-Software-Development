// Dựng repo todo-api cho Bài 8: đã có ba vòng Test 1, Task 1, Test 2, Task 2, Test 3, Task 3 (bản mẫu trong
// starter/after-task3), để bạn viết test trường hợp biên ngay sau commit "Task 3".
// Đứng ở thư mục ex8 rồi gõ:
//
//   node starter/setup-after-task3.js                     dựng todo-api
//   node starter/setup-after-task3.js --name todo-api-2   dựng thêm một repo khác tên
//
// Tác giả và ngày cố định nên mã commit giống nhau trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const STARTER = __dirname;
const STATE = path.join(STARTER, 'after-task3');
const cliArgs = process.argv.slice(2);
const name = cliArgs[0] === '--name' && cliArgs[1] ? cliArgs[1] : 'todo-api';
const destination = path.resolve(path.dirname(STARTER), name);
const TITLES = ['', 'chuẩn hóa chữ để tìm', 'đọc và kiểm tham số tìm, lọc', 'lọc danh sách việc'];

if (fs.existsSync(destination)) {
  console.log(`Đã có ${destination}. Muốn dựng lại thì đổi tên thư mục đó, hoặc dùng --name <tên khác>.`);
  process.exit(1);
}
// Ba commit đầu (Điểm xuất phát, Spec, Plan) dựng bằng setup-repo.js như mọi bài.
execFileSync(process.execPath, [path.join(STARTER, 'setup-repo.js'), '--name', name], { stdio: 'ignore' });

let minute = 0;
function commit(title, files) {
  minute += 5;
  const stamp = `2026-12-17T09:${String(minute).padStart(2, '0')}:00+07:00`;
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Nam', GIT_AUTHOR_EMAIL: 'nam@example.com', GIT_AUTHOR_DATE: stamp,
    GIT_COMMITTER_NAME: 'Nam', GIT_COMMITTER_EMAIL: 'nam@example.com', GIT_COMMITTER_DATE: stamp };
  fs.cpSync(files, destination, { recursive: true });
  const git = args => execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...args], { cwd: destination, env, encoding: 'utf8' });
  git(['add', '-A']);
  git(['commit', '-q', '-m', title]);
}
for (const k of [1, 2, 3]) {
  commit(`Test ${k}: ${TITLES[k]}`, path.join(STATE, `test${k}`));
  if (k === 3) fs.copyFileSync(path.join(STATE, 'TDD_LOG.md'), path.join(destination, 'TDD_LOG.md'));
  commit(`Task ${k}: ${TITLES[k]}`, path.join(STATE, `task${k}`));
}
console.log(`Đã dựng repo ${destination} (đã có Test 1 đến Task 3):`);
console.log(execFileSync('git', ['log', '--oneline'], { cwd: destination, encoding: 'utf8' }).trim());
