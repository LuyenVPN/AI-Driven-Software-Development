// App Todo dòng lệnh theo HOP_DONG.md: add, list, done, rename.
// Bản dựng lại cố định của Lần 0 (người soạn viết, qua 8/8 test lần 0), dùng khi không còn repo buổi 2.
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

function load() {
  if (!fs.existsSync(DATA_FILE)) return { nextId: 1, tasks: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function add(args) {
  const title = args.join(' ').trim();
  if (title === '') fail('Tên việc không được rỗng.');
  const data = load();
  const task = { id: data.nextId, title, done: false };
  data.tasks.push(task);
  data.nextId += 1;
  save(data);
  console.log(`Đã thêm #${task.id}: ${task.title}`);
}

function list() {
  const data = load();
  if (data.tasks.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }
  for (const t of [...data.tasks].sort((a, b) => a.id - b.id)) {
    console.log(`#${t.id} [${t.done ? 'x' : ' '}] ${t.title}`);
  }
}

function done(args) {
  const text = args[0] || '';
  if (!/^\d+$/.test(text)) fail(`Số việc không hợp lệ: "${text}".`);
  const data = load();
  const task = data.tasks.find(t => t.id === Number(text));
  if (!task) fail(`Không có việc #${text}.`);
  task.done = true;
  save(data);
  console.log(`Đã xong #${task.id}: ${task.title}`);
}

function rename(args) {
  const text = args[0] || '';
  if (!/^\d+$/.test(text)) fail(`Số việc không hợp lệ: "${text}".`);
  if (args.length < 2) fail('Thiếu tên mới.');
  const newTitle = args.slice(1).join(' ').trim();
  if (newTitle === '') fail('Tên mới không được rỗng.');
  const data = load();
  const task = data.tasks.find(t => t.id === Number(text));
  if (!task) fail(`Không có việc #${text}.`);
  const oldTitle = task.title;
  task.title = newTitle;
  save(data);
  console.log(`Đã đổi tên #${task.id}: ${oldTitle} -> ${task.title}`);
}

const [command, ...args] = process.argv.slice(2);
const commands = { add, list, done, rename };
if (!commands[command]) {
  fail('Cách dùng: node todo.js add "<tên việc>" | list | done <số> | rename <số> "<tên mới>"');
}
commands[command](args);
