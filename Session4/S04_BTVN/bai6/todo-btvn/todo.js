// App Todo dòng lệnh theo HOP_DONG_V2.md: add, list, done, due.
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

function isValidDate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d;
}

function add(args) {
  let titleArgs = args;
  let due = null;
  const hanIndex = args.indexOf('--han');
  if (hanIndex !== -1) {
    if (hanIndex === args.length - 1) fail('Thiếu ngày sau --han.');
    if (hanIndex !== args.length - 2) fail('Tham số --han <YYYY-MM-DD> phải nằm ở cuối lệnh.');
    due = args[hanIndex + 1];
    if (!isValidDate(due)) fail(`Ngày hạn không hợp lệ: "${due}". Định dạng đúng là YYYY-MM-DD.`);
    titleArgs = args.slice(0, hanIndex);
  }
  const title = titleArgs.join(' ').trim();
  if (title === '') fail('Tên việc không được rỗng.');
  const data = load();
  const task = { id: data.nextId, title, done: false };
  if (due !== null) task.due = due;
  data.tasks.push(task);
  data.nextId += 1;
  save(data);
  console.log(task.due ? `Đã thêm #${task.id}: ${task.title} (hạn ${task.due})` : `Đã thêm #${task.id}: ${task.title}`);
}

function list() {
  const data = load();
  if (data.tasks.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }
  for (const t of [...data.tasks].sort((a, b) => a.id - b.id)) {
    const suffix = t.due ? ` (hạn ${t.due})` : '';
    console.log(`#${t.id} [${t.done ? 'x' : ' '}] ${t.title}${suffix}`);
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

function todayString() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function due(args) {
  if (args.length > 1) fail('Cách dùng: node todo.js due [<YYYY-MM-DD>]');
  const targetDate = args[0] === undefined ? todayString() : args[0];
  if (!isValidDate(targetDate)) fail(`Ngày không hợp lệ: "${targetDate}". Định dạng đúng là YYYY-MM-DD.`);
  const data = load();
  const matched = data.tasks
    .filter(t => !t.done && t.due && t.due <= targetDate)
    .sort((a, b) => (a.due === b.due ? a.id - b.id : a.due.localeCompare(b.due)));
  if (matched.length === 0) {
    console.log('Không có việc đến hạn.');
    return;
  }
  for (const t of matched) {
    const overdue = t.due < targetDate ? ', quá hạn' : '';
    console.log(`#${t.id} [ ] ${t.title} (hạn ${t.due}${overdue})`);
  }
}

const [command, ...args] = process.argv.slice(2);
const commands = { add, list, done, due };
if (!commands[command]) {
  fail('Cách dùng: node todo.js add "<tên việc>" [--han <YYYY-MM-DD>] | list | done <số> | due [<YYYY-MM-DD>]');
}
commands[command](args);
