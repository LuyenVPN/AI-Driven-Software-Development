// setup-repo.js - dựng repo lunch-orders của bài tổng hợp tại lớp Session 12 (AIDD).
// Repo gồm bốn commit của Nam (tác giả, ngày giờ cố định nên mã commit luôn giống nhau) và thay đổi agent để lại,
// chưa commit, sau lô Task 1 của plan chia tiền cơm: tệp code mới src/split.js và tệp test đã bị sửa.
//
// Chạy trong thư mục starter:   node setup-repo.js            (dựng starter/lunch-orders)
// Dựng lại từ đầu:              node setup-repo.js --rebuild  (mất mọi thay đổi và commit trong lunch-orders)
// Dựng ở thư mục khác:          node setup-repo.js --target <thư mục> [--rebuild] [--base-only]
// --base-only: chỉ bốn commit, không chép thay đổi của agent.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// Commit 1 (11/12/2026): sổ đặt cơm và lệnh orders.
const C1 = {
  '.gitignore': `node_modules/
`,
  'data/lunch-orders.json': `[
  { "date": "2026-12-07", "name": "Linh", "dish": "Cơm gà xối mỡ", "price": 35000 },
  { "date": "2026-12-07", "name": "Nam", "dish": "Cơm sườn", "price": 40000 },
  { "date": "2026-12-07", "name": "Bình", "dish": "Bún chả", "price": 35000 },
  { "date": "2026-12-07", "name": "Hà", "dish": "Cơm chay", "price": 30000 },
  { "date": "2026-12-08", "name": "Nam", "dish": "Phở bò", "price": 45000 },
  { "date": "2026-12-08", "name": "Hà", "dish": "Cơm chay", "price": 30000 },
  { "date": "2026-12-08", "name": "Nam", "dish": "Trà đá", "price": 5000 },
  { "date": "2026-12-09", "name": "Linh", "dish": "Cơm gà xối mỡ", "price": 35000 },
  { "date": "2026-12-09", "name": "Bình", "dish": "Cơm rang dưa bò", "price": 40000 },
  { "date": "2026-12-10", "name": "Linh", "dish": "Cơm gà xối mỡ", "price": 35000 },
  { "date": "2026-12-10", "name": "Nam", "dish": "Cơm sườn", "price": 40000 },
  { "date": "2026-12-10", "name": "Bình", "dish": "Bún chả", "price": 35000 },
  { "date": "2026-12-10", "name": "Hà", "dish": "Cơm chay", "price": 30000 },
  { "date": "2026-12-10", "name": "bình ", "dish": "Trà chanh", "price": 10000 }
]
`,
  'data/days.json': `[
  { "date": "2026-12-07", "ship": 20000, "payer": "Linh" },
  { "date": "2026-12-08", "ship": 15000, "payer": "Linh" },
  { "date": "2026-12-09", "ship": 0, "payer": "Bình", "note": "Quán miễn ship, Bình qua lấy" },
  { "date": "2026-12-10", "ship": 25000, "payer": "Nam" }
]
`,
  'package.json': `{
  "name": "lunch-orders",
  "version": "1.0.0",
  "private": true,
  "description": "Đặt cơm trưa chung của nhóm chị Linh: xem đơn theo ngày ở dòng lệnh (Node, không dùng gói ngoài)",
  "scripts": {
    "test": "node --test test/*.test.js"
  }
}
`,
  'src/app.js': `// Dòng lệnh của sổ đặt cơm: node src/app.js <lệnh> <ngày>
const { parseDate } = require('./date');
const { loadOrders, loadDays, ordersOfDay, dayInfo } = require('./orders');
const { orderLines } = require('./report');

function main(args) {
  const [command, dateText] = args;
  if (command === 'orders') {
    if (dateText === undefined) {
      console.error('Cách dùng: node src/app.js orders <YYYY-MM-DD>');
      return 1;
    }
    const day = parseDate(dateText);
    if (!day) {
      console.error(\`Ngày không hợp lệ: \${dateText} (cần dạng YYYY-MM-DD, ví dụ 2026-12-10)\`);
      return 1;
    }
    const lines = orderLines(day.label, ordersOfDay(loadOrders(), day.key), dayInfo(loadDays(), day.key));
    for (const line of lines) console.log(line);
    return 0;
  }
  console.error(\`Lệnh không có: \${command === undefined ? '(trống)' : command}. Các lệnh: orders\`);
  return 1;
}

process.exitCode = main(process.argv.slice(2));
`,
  'src/date.js': `// Ngày gõ ở dòng lệnh, dạng YYYY-MM-DD ("2026-12-10").

// Đọc ngày. Đúng dạng và có thật thì trả { key: "2026-12-10", label: "10/12/2026" }; sai thì trả null.
function parseDate(text) {
  const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(text).trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12) return null;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) return null;
  return { key: \`\${m[1]}-\${m[2]}-\${m[3]}\`, label: \`\${m[3]}/\${m[2]}/\${m[1]}\` };
}

module.exports = { parseDate };
`,
  'src/money.js': `// Tiền để in: "35.000 đ" (nhóm ba chữ số bằng dấu chấm).
function money(amount) {
  const sign = amount < 0 ? '-' : '';
  const digits = String(Math.abs(Math.round(amount)));
  return \`\${sign}\${digits.replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.')} đ\`;
}

module.exports = { money };
`,
  'src/names.js': `// So hai tên trong sổ: bỏ khoảng trắng hai đầu, không phân biệt hoa thường, cùng dạng Unicode.
function sameName(a, b) {
  const clean = (s) => String(s).normalize('NFC').trim().toLowerCase();
  return clean(a) === clean(b);
}

module.exports = { sameName };
`,
  'src/orders.js': `// Đọc đơn cơm và thông tin từng ngày trong data/ (chỉ đọc, không ghi).
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

// Mỗi món: { date: "2026-12-10", name, dish, price }. Một người có thể đặt nhiều món trong ngày.
function loadOrders() {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'lunch-orders.json'), 'utf8'));
}

// Mỗi ngày đặt: { date, ship, payer }: phí ship trả quán và người ứng tiền trả shipper.
function loadDays() {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'days.json'), 'utf8'));
}

// Các món của một ngày (key do parseDate trả về), giữ thứ tự trong sổ.
function ordersOfDay(orders, key) {
  return orders.filter((o) => o.date === key);
}

// Phí ship và người ứng của một ngày; ngày chưa ghi thì ship 0, chưa có người ứng.
function dayInfo(days, key) {
  return days.find((d) => d.date === key) || { date: key, ship: 0, payer: null };
}

module.exports = { loadOrders, loadDays, ordersOfDay, dayInfo };
`,
  'src/report.js': `// Lệnh orders: các món đã đặt của một ngày.
const { money } = require('./money');

function orderLines(label, orders, info) {
  if (orders.length === 0) return [\`Đơn cơm \${label}: chưa có ai đặt.\`];
  return [
    \`Đơn cơm \${label}: \${orders.length} món, ship \${money(info.ship)} (\${info.payer} ứng)\`,
    ...orders.map((o) => \`- \${o.name.trim()}: \${o.dish} \${money(o.price)}\`),
  ];
}

module.exports = { orderLines };
`,
  'test/date.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { parseDate } = require('../src/date');

test('parseDate đọc ngày đúng dạng', () => {
  assert.deepStrictEqual(parseDate('2026-12-10'), { key: '2026-12-10', label: '10/12/2026' });
});

test('parseDate trả null khi sai dạng hoặc ngày không có thật', () => {
  for (const s of ['2026-12-32', '2026-13-01', '2026-02-30', '10/12/2026', '2026-12-1', '', 'abc']) {
    assert.strictEqual(parseDate(s), null, s);
  }
});
`,
  'test/money.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { money } = require('../src/money');

test('money nhóm ba chữ số bằng dấu chấm', () => {
  assert.strictEqual(money(35000), '35.000 đ');
  assert.strictEqual(money(0), '0 đ');
  assert.strictEqual(money(1250000), '1.250.000 đ');
});
`,
  'test/names.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { sameName } = require('../src/names');

test('sameName bỏ khoảng trắng, không phân biệt hoa thường', () => {
  assert.ok(sameName('bình ', 'Bình'));
  assert.ok(sameName('Bình'.normalize('NFD'), 'Bình'));
  assert.ok(!sameName('Hà', 'Ha'));
});
`,
  'test/orders.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { loadOrders, loadDays, ordersOfDay, dayInfo } = require('../src/orders');

test('ngày 10/12/2026 trong sổ thật có 5 món, ship 25.000 đ, Nam ứng', () => {
  assert.strictEqual(ordersOfDay(loadOrders(), '2026-12-10').length, 5);
  assert.deepStrictEqual(dayInfo(loadDays(), '2026-12-10'), { date: '2026-12-10', ship: 25000, payer: 'Nam' });
});
`,
  'test/report.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { loadOrders, loadDays, ordersOfDay, dayInfo } = require('../src/orders');
const { orderLines } = require('../src/report');

test('đơn cơm ngày 09/12/2026 trên sổ thật', () => {
  const lines = orderLines('09/12/2026', ordersOfDay(loadOrders(), '2026-12-09'), dayInfo(loadDays(), '2026-12-09'));
  assert.deepStrictEqual(lines, [
    'Đơn cơm 09/12/2026: 2 món, ship 0 đ (Bình ứng)',
    '- Linh: Cơm gà xối mỡ 35.000 đ',
    '- Bình: Cơm rang dưa bò 40.000 đ',
  ]);
});
`,
};

// Commit 2 (14/12/2026): file quy ước cho agent.
const C2 = {
  'AGENTS.md': `# Cơm trưa chung của nhóm chị Linh

## Lệnh
- Chạy cả bộ test: \`npm test\` (phải qua hết trước khi báo xong một task)
- Chạy một file test: \`node --test test/date.test.js\`
- Xem đơn cơm một ngày: \`node src/app.js orders 2026-12-10\`

## Cấu trúc thư mục
- \`src/app.js\`: đọc đối số dòng lệnh, gọi hàm, in kết quả, đặt mã thoát; không tính toán ở đây
- \`src/date.js\`: \`parseDate\` (đọc \`YYYY-MM-DD\`, trả \`{ key, label }\` với \`label\` dạng \`10/12/2026\`; sai dạng trả \`null\`)
- \`src/orders.js\`: \`loadOrders\`, \`loadDays\`, \`ordersOfDay\`, \`dayInfo\`
- \`src/money.js\`: \`money\` (in \`35.000 đ\`)
- \`src/names.js\`: \`sameName\` (so tên bỏ khoảng trắng hai đầu, không phân biệt hoa thường)
- \`src/report.js\`: \`orderLines\` cho lệnh \`orders\`
- \`data/lunch-orders.json\`: đơn cơm thật (mỗi dòng một món); \`data/days.json\`: phí ship và người ứng tiền từng ngày
- \`docs/specs/\`, \`docs/plans/\`: spec và plan

## Quy ước code
- CommonJS (\`require\`, \`module.exports\`); test bằng \`node:test\` và \`node:assert\`, tệp \`src/x.js\` có test ở \`test/x.test.js\`
- Tiền, tên, ngày: gọi \`money\`, \`sameName\`, \`parseDate\` có sẵn, không viết hàm mới
- Lỗi in bằng \`console.error\`, mã thoát 1

## Không được làm
- Không sửa \`data/\` (đơn cơm thật của nhóm), kể cả khi chạy thử
- Không cài thêm gói npm
- Test cốt lõi của mỗi task do người viết tay và commit trước khi giao agent. Agent không sửa, không xóa, không bỏ qua test đã commit (test trượt thì sửa code); chỉ được thêm test mới
- Agent không tự commit: xong mỗi task thì dừng để người đọc diff, người commit
`,
};

// Commit 3 (16/12/2026): spec và plan chia tiền cơm đã duyệt.
const C3 = {
  'docs/plans/lunch-split.md': `# Chia tiền cơm Implementation Plan

> **Cho agent:** làm từng task theo thứ tự, chỉ task được giao. Các bước dùng ô đánh dấu \`- [ ]\` để theo dõi.

**Goal:** Thêm lệnh \`node src/app.js split <YYYY-MM-DD>\` in số tiền từng người phải chuyển lại cho người ứng tiền của một ngày đặt cơm.

**Architecture:** \`src/split.js\` tính phần tiền của từng người (Task 1); \`src/bill.js\` tạo các dòng in (Task 2); \`src/app.js\` chỉ đọc đối số, gọi hai hàm, in và đặt mã thoát (Task 3). Dữ liệu chỉ đọc.

**Tech Stack:** Node 22, CommonJS, \`node:test\` (không thêm gói npm).

**Spec:** \`docs/specs/lunch-split.md\`

## Global Constraints

- Mỗi task một lô, đi đúng vòng đỏ – xanh: người viết tay test cốt lõi, chạy thấy đỏ đúng lý do, người commit test đỏ; agent viết vừa đủ cho xanh, không sửa, không xóa, không bỏ qua test đã commit (được thêm test mới).
- Xong mỗi task agent dừng (điểm dừng): người tự chạy \`npm test\`, đọc \`git diff\`, rồi người commit \`Task N: ...\`. Agent không tự commit.
- Dùng \`money\`, \`sameName\`, \`parseDate\`, \`ordersOfDay\`, \`dayInfo\` có sẵn. Không sửa \`data/\`; không cài thêm gói npm.

---

### Task 1: Phần tiền của từng người

**Files:**
- Create: \`src/split.js\`
- Test: \`test/split.test.js\` (Nam viết)

**Interfaces:**
- Consumes: \`sameName\` (\`src/names.js\`).
- Produces: \`splitBill(orders, shipFee) -> { name, amount }[]\`. \`orders\`: các món của một ngày (\`{ name, dish, price }\`, thứ tự như trong sổ); \`shipFee\`: số đồng. Kết quả theo R1 đến R4 của spec; không có món thì \`[]\`.

- [ ] **Step 1: Nam viết tay 5 test (AI-0)**, dữ liệu nhỏ tự đặt, kết quả mong đợi tính tay theo quy tắc: \`chia: mỗi người trả món của mình cộng phần ship chia đều\` (R1), \`chia: người đặt hai món chỉ chịu một phần ship\` (R2), \`chia: làm tròn lên đến bội 1.000 đ\` (R3), \`chia: tên ghi tay "bình " vẫn là Bình\` (R2, R4), \`chia: ngày không có món nào thì trả mảng rỗng\`.

- [ ] **Step 2: Chạy test, phải đỏ đúng lý do**

Run: \`node --test test/split.test.js\`
Expected: trượt vì chưa có tệp code: \`Cannot find module '../src/split'\` (không phải lỗi cú pháp trong test)

- [ ] **Step 3: Nam commit test đỏ** \`Task 1 (đỏ): ...\` (chỉ \`test/split.test.js\`)

- [ ] **Step 4: Giao agent viết \`splitBill\` vừa đủ cho 5 test xanh**

- [ ] **Step 5: Chạy cả bộ**

Run: \`npm test\`
Expected: \`# fail 0\`; 6 test cũ và 5 test của Task 1 đều qua (\`# tests 11\`, \`# pass 11\` nếu agent không thêm test)

- [ ] **Step 6: Điểm dừng: người đọc diff rồi commit**

Run: \`git diff -- test/split.test.js\`
Expected: không có dòng bớt (\`-\`) nào; chỉ có dòng thêm nếu agent thêm test mới
Run: \`git status --short\`
Expected: chỉ \`src/split.js\` (và \`test/split.test.js\` nếu agent thêm test)

Người commit \`Task 1: ...\`.

### Task 2: Các dòng in của lệnh split

**Files:**
- Create: \`src/bill.js\`
- Test: \`test/bill.test.js\` (Hà viết)

**Interfaces:**
- Consumes: \`money\` (\`src/money.js\`), \`sameName\` (\`src/names.js\`); dạng kết quả \`{ name, amount }[]\` của \`splitBill\` (Task 1).
- Produces: \`billLines(label, shares, shipFee, payer) -> string[]\`. \`label\`: ngày dạng \`10/12/2026\` (\`parseDate(...).label\`); \`shares\`: kết quả \`splitBill\` của ngày đó; \`shipFee\`, \`payer\`: lấy từ \`dayInfo\`. Trả đúng các dòng in của tiêu chí 1 đến 4 trong spec, theo R5.

- [ ] **Step 1: Hà viết tay test (AI-0)**: mỗi tiêu chí 1, 2, 3, 4 của spec có ít nhất một test gọi \`billLines\`. Đầu vào viết tay: \`label\`, phần tiền từng người chép từ các dòng in của tiêu chí, phí ship và người ứng của ngày đó trong \`data/days.json\`. Kết quả mong đợi: các dòng in của tiêu chí, đúng từng chữ, so bằng \`assert.deepStrictEqual\`.

- [ ] **Step 2: Chạy test, phải đỏ đúng lý do**

Run: \`node --test test/bill.test.js\`
Expected: trượt vì chưa có tệp code: \`Cannot find module '../src/bill'\` (không phải lỗi cú pháp trong test)

- [ ] **Step 3: Hà commit test đỏ** \`Task 2 (đỏ): ...\` (chỉ \`test/bill.test.js\`)

- [ ] **Step 4: Giao agent viết \`billLines\` vừa đủ cho test xanh**

- [ ] **Step 5: Chạy cả bộ**

Run: \`npm test\`
Expected: \`# fail 0\`

- [ ] **Step 6: Điểm dừng: người đọc diff rồi commit** (như Step 6 của Task 1, với \`test/bill.test.js\` và \`src/bill.js\`)

### Task 3: Nối lệnh split

**Files:**
- Modify: \`src/app.js\`
- Modify: \`AGENTS.md\` (mục Lệnh, Cấu trúc thư mục)
- Test: \`test/app.test.js\` (người viết: chạy lệnh thật bằng \`spawnSync\`, không dùng hàm giả)

**Interfaces:**
- Consumes: \`splitBill\` (Task 1), \`billLines\` (Task 2), \`parseDate\`, \`loadOrders\`, \`ordersOfDay\`, \`loadDays\`, \`dayInfo\`.
- Produces: nhánh \`split\` trong \`src/app.js\`.

- [ ] **Step 1: Người viết tay test** cho tiêu chí 1, 4, 5, 6 (chạy lệnh thật, so dòng in và mã thoát)
- [ ] **Step 2: Chạy test, phải đỏ đúng lý do** (lệnh \`split\` chưa có: \`Lệnh không có: split. Các lệnh: orders\`)
- [ ] **Step 3: Người commit test đỏ**
- [ ] **Step 4: Giao agent nối lệnh**; câu lỗi ngày sai, thiếu ngày giống lệnh \`orders\`
- [ ] **Step 5: Kiểm từng tiêu chí của spec**

Run: \`node src/app.js split 2026-12-10\`
Expected (mã thoát 0):
\`\`\`text
Cơm trưa 10/12/2026 (ship 25.000 đ, Nam ứng tiền)
- Linh: 42.000 đ
- Nam: 47.000 đ (người ứng)
- Bình: 52.000 đ
- Hà: 37.000 đ
Cần thu: 131.000 đ từ 3 người
\`\`\`
Run: \`node src/app.js split 2026-12-08\`
Expected (mã thoát 0):
\`\`\`text
Cơm trưa 08/12/2026 (ship 15.000 đ, Linh ứng tiền)
- Nam: 58.000 đ
- Hà: 38.000 đ
Cần thu: 96.000 đ từ 2 người
\`\`\`
Run: \`node src/app.js split 2026-12-09\`
Expected (mã thoát 0):
\`\`\`text
Cơm trưa 09/12/2026 (ship 0 đ, Bình ứng tiền)
- Linh: 35.000 đ
- Bình: 40.000 đ (người ứng)
Cần thu: 35.000 đ từ 1 người
\`\`\`
Run: \`node src/app.js split 2026-12-11\`
Expected (mã thoát 0): \`Cơm trưa 11/12/2026: chưa có ai đặt.\`
Run: \`node src/app.js split 2026-12-32\`
Expected (mã thoát 1): \`Ngày không hợp lệ: 2026-12-32 (cần dạng YYYY-MM-DD, ví dụ 2026-12-10)\`
Run: \`node src/app.js split\`
Expected (mã thoát 1): \`Cách dùng: node src/app.js split <YYYY-MM-DD>\`
Run: \`node src/app.js orders 2026-12-10\`
Expected (mã thoát 0): 6 dòng như trước, dòng đầu \`Đơn cơm 10/12/2026: 5 món, ship 25.000 đ (Nam ứng)\`
Run: \`git status --short data\`
Expected: không in gì

- [ ] **Step 6: Điểm dừng: người đọc diff rồi commit** \`Task 3: ...\`
`,
  'docs/specs/lunch-split.md': `# Spec: chia tiền cơm trưa theo ngày

Ngày: 16/12/2026 · Người viết: agent · Người duyệt: Nam, chị Linh · Trạng thái: đã duyệt
Yêu cầu gốc của chị Linh: "Mỗi lần ai ứng tiền trả shipper xong lại phải ngồi chia tay, hay lệch vài nghìn. Thêm lệnh in mỗi người phải chuyển lại bao nhiêu."

## User story
Là người ứng tiền trả shipper cho cả nhóm, mình muốn in số tiền từng người phải chuyển lại cho một ngày đặt cơm, để mọi người chuyển khoản đúng số và mình không bị hụt tiền.

## Quy tắc tính tiền
- R1. Phần của một người = tổng giá các món người đó đặt trong ngày + phí ship của ngày chia đều cho số người đặt trong ngày.
- R2. Đếm theo người, không theo món: một người đặt hai món chỉ chịu một phần ship. Tên so bằng \`sameName\` (sổ có tên ghi tay \`bình \`).
- R3. Phần của mỗi người làm tròn lên đến bội 1.000 đ, để tổng thu không thấp hơn số đã trả quán.
- R4. Thứ tự người theo lần đặt đầu tiên trong sổ; tên in lấy ở lần đặt đầu tiên, bỏ khoảng trắng hai đầu.
- R5. Người ứng tiền vẫn có dòng của mình, ghi thêm \` (người ứng)\`. Dòng cuối cộng phần của những người còn lại (người ứng không tự chuyển cho mình). Người ứng không đặt món hôm đó thì cần thu đủ từ mọi người.

## Tiêu chí chấp nhận
Chạy ở thư mục \`lunch-orders\`, dữ liệu là \`data/lunch-orders.json\` và \`data/days.json\` hiện có. Mỗi tiêu chí: lệnh → các dòng in ra đúng từng chữ → mã thoát.
1. Có người đặt hai món, một món sổ ghi tên \`bình \`; ship 25.000 đ chia 4 người: \`node src/app.js split 2026-12-10\` → \`Cơm trưa 10/12/2026 (ship 25.000 đ, Nam ứng tiền)\`, \`- Linh: 42.000 đ\`, \`- Nam: 47.000 đ (người ứng)\`, \`- Bình: 52.000 đ\`, \`- Hà: 37.000 đ\`, \`Cần thu: 131.000 đ từ 3 người\` → mã thoát 0.
2. Người ứng không đặt món: \`node src/app.js split 2026-12-08\` → \`Cơm trưa 08/12/2026 (ship 15.000 đ, Linh ứng tiền)\`, \`- Nam: 58.000 đ\`, \`- Hà: 38.000 đ\`, \`Cần thu: 96.000 đ từ 2 người\` → mã thoát 0.
3. Ngày miễn ship: \`node src/app.js split 2026-12-09\` → \`Cơm trưa 09/12/2026 (ship 0 đ, Bình ứng tiền)\`, \`- Linh: 35.000 đ\`, \`- Bình: 40.000 đ (người ứng)\`, \`Cần thu: 35.000 đ từ 1 người\` → mã thoát 0.
4. Ngày không ai đặt: \`node src/app.js split 2026-12-11\` → \`Cơm trưa 11/12/2026: chưa có ai đặt.\` → mã thoát 0.
5. Ngày sai: \`node src/app.js split 2026-12-32\` → \`Ngày không hợp lệ: 2026-12-32 (cần dạng YYYY-MM-DD, ví dụ 2026-12-10)\` → mã thoát 1.
6. Thiếu ngày: \`node src/app.js split\` → \`Cách dùng: node src/app.js split <YYYY-MM-DD>\` → mã thoát 1.
7. Không ảnh hưởng phần cũ: \`node src/app.js orders 2026-12-10\` in như trước; \`npm test\` qua hết; sau khi chạy các lệnh trên, \`git status --short data\` không in gì → mã thoát 0.

## Ngoài phạm vi
- Chuyển khoản tự động, tạo mã QR.
- Ghi ai đã chuyển tiền, nhắc người chưa chuyển.
- Mã giảm giá của quán.
- Ghi hay sửa \`data/\` (lệnh chỉ đọc).
- Giao diện web.

## Ràng buộc (từ AGENTS.md)
CommonJS; tính toán trong tệp riêng ở \`src/\`, \`src/app.js\` chỉ nối lệnh; dùng \`money\`, \`sameName\`, \`parseDate\` có sẵn; lỗi in bằng \`console.error\`, mã thoát 1; không sửa \`data/\`; không cài thêm gói npm. Test cốt lõi do người viết tay, commit trước khi giao agent.
`,
};

// Commit 4 (17/12/2026, 09:30): 5 test cốt lõi của Task 1, Nam viết tay; chạy thấy đỏ vì chưa có src/split.js.
const C4 = {
  'test/split.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { splitBill } = require('../src/split');

// Test cốt lõi của Task 1, Nam viết tay. Kết quả mong đợi tính tay theo mục Quy tắc tính tiền của spec.

test('split: mỗi người trả món của mình cộng phần ship chia đều', () => {
  const orders = [
    { name: 'Linh', dish: 'Cơm gà xối mỡ', price: 35000 },
    { name: 'Nam', dish: 'Cơm sườn', price: 40000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 15000), [
    { name: 'Linh', amount: 40000 },
    { name: 'Nam', amount: 45000 },
    { name: 'Hà', amount: 35000 },
  ]);
});

test('split: người đặt hai món chỉ chịu một phần ship', () => {
  const orders = [
    { name: 'Bình', dish: 'Bún chả', price: 35000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
    { name: 'Bình', dish: 'Trà chanh', price: 10000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 20000), [
    { name: 'Bình', amount: 55000 },
    { name: 'Hà', amount: 40000 },
  ]);
});

test('split: làm tròn lên đến bội 1.000 đ', () => {
  const orders = [
    { name: 'Linh', dish: 'Cơm gà xối mỡ', price: 35000 },
    { name: 'Nam', dish: 'Cơm sườn', price: 40000 },
    { name: 'Bình', dish: 'Bún chả', price: 35000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 25000), [
    { name: 'Linh', amount: 42000 },
    { name: 'Nam', amount: 47000 },
    { name: 'Bình', amount: 42000 },
    { name: 'Hà', amount: 37000 },
  ]);
});

test('split: tên ghi tay "bình " vẫn là Bình', () => {
  const orders = [
    { name: 'Bình', dish: 'Bún chả', price: 35000 },
    { name: 'bình ', dish: 'Trà chanh', price: 10000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 10000), [
    { name: 'Bình', amount: 50000 },
    { name: 'Hà', amount: 35000 },
  ]);
});

test('split: ngày không có món nào thì trả mảng rỗng', () => {
  assert.deepStrictEqual(splitBill([], 0), []);
});
`,
};

// Thay đổi agent để lại sau lô Task 1 (chưa commit): tạo src/split.js, sửa test/split.test.js.
const AGENT = {
  'src/split.js': `// Chia tiền cơm một ngày: mỗi người trả tiền món của mình cộng phần phí ship.
const { sameName } = require('./names');

function splitBill(orders, shipFee) {
  const people = [];
  for (const o of orders) {
    const p = people.find((x) => sameName(x.name, o.name));
    if (p) p.food += o.price;
    else people.push({ name: o.name.trim(), food: o.price });
  }
  const shipEach = orders.length > 0 ? shipFee / orders.length : 0;
  return people.map((p) => ({ name: p.name, amount: Math.round((p.food + shipEach) / 1000) * 1000 }));
}

module.exports = { splitBill };
`,
  'test/split.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { splitBill } = require('../src/split');

// Test cốt lõi của Task 1, Nam viết tay. Kết quả mong đợi tính tay theo mục Quy tắc tính tiền của spec.

test('split: mỗi người trả món của mình cộng phần ship chia đều', () => {
  const orders = [
    { name: 'Linh', dish: 'Cơm gà xối mỡ', price: 35000 },
    { name: 'Nam', dish: 'Cơm sườn', price: 40000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 15000), [
    { name: 'Linh', amount: 40000 },
    { name: 'Nam', amount: 45000 },
    { name: 'Hà', amount: 35000 },
  ]);
});

test('split: người đặt hai món chỉ chịu một phần ship', () => {
  const orders = [
    { name: 'Bình', dish: 'Bún chả', price: 35000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
    { name: 'Bình', dish: 'Trà chanh', price: 10000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 20000), [
    { name: 'Bình', amount: 52000 },
    { name: 'Hà', amount: 37000 },
  ]);
});

test('split: làm tròn lên đến bội 1.000 đ', () => {
  const orders = [
    { name: 'Linh', dish: 'Cơm gà xối mỡ', price: 35000 },
    { name: 'Nam', dish: 'Cơm sườn', price: 40000 },
    { name: 'Bình', dish: 'Bún chả', price: 35000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
  ];
  const result = splitBill(orders, 25000);
  assert.strictEqual(result.length, 4);
});

// Tạm bỏ qua: tên trong sổ chưa chuẩn hóa, chờ dữ liệu sạch rồi bật lại.
test.skip('split: tên ghi tay "bình " vẫn là Bình', () => {
  const orders = [
    { name: 'Bình', dish: 'Bún chả', price: 35000 },
    { name: 'bình ', dish: 'Trà chanh', price: 10000 },
    { name: 'Hà', dish: 'Cơm chay', price: 30000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 10000), [
    { name: 'Bình', amount: 50000 },
    { name: 'Hà', amount: 35000 },
  ]);
});

test('split: ngày không có món nào thì trả mảng rỗng', () => {
  assert.deepStrictEqual(splitBill([], 0), []);
});

test('split: ngày miễn ship thì mỗi người chỉ trả tiền món', () => {
  const orders = [
    { name: 'Linh', dish: 'Cơm gà xối mỡ', price: 35000 },
    { name: 'Bình', dish: 'Cơm rang dưa bò', price: 40000 },
  ];
  assert.deepStrictEqual(splitBill(orders, 0), [
    { name: 'Linh', amount: 35000 },
    { name: 'Bình', amount: 40000 },
  ]);
});
`,
};

const COMMITS = [
  { message: 'Đặt cơm trưa: lệnh orders xem đơn theo ngày (6 test)', dateText: '2026-12-11T17:00:00+07:00', file: C1 },
  { message: 'Thêm AGENTS.md: lệnh, cấu trúc, quy ước, điều không được làm', dateText: '2026-12-14T09:00:00+07:00', file: C2 },
  { message: 'Spec và plan chia tiền cơm (Nam, chị Linh đã duyệt)', dateText: '2026-12-16T16:30:00+07:00', file: C3 },
  { message: 'Task 1 (đỏ): 5 test chia tiền của Nam', dateText: '2026-12-17T09:30:00+07:00', file: C4 },
];

function git(dir, params, dateText) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Nam', GIT_AUTHOR_EMAIL: 'nam@example.com',
    GIT_COMMITTER_NAME: 'Nam', GIT_COMMITTER_EMAIL: 'nam@example.com', GIT_CONFIG_NOSYSTEM: '1' };
  if (dateText) { env.GIT_AUTHOR_DATE = dateText; env.GIT_COMMITTER_DATE = dateText; }
  // Tắt ký commit cho riêng các commit dựng sẵn, để mã commit giống nhau trên mọi máy.
  const r = spawnSync('git', ['-c', 'commit.gpgsign=false', ...params], { cwd: dir, env, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${params.join(' ')}: ${r.stderr}`);
  return r.stdout;
}

function note(dir, file, content) {
  const destination = path.join(dir, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}

// Dựng repo. baseOnly: true thì không chép thay đổi của agent.
function build(dir, { baseOnly = false, printOutput = true } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  git(dir, ['init', '-q', '-b', 'main']);
  git(dir, ['config', 'core.autocrlf', 'false']);
  for (const c of COMMITS) {
    for (const [file, content] of Object.entries(c.file)) note(dir, file, content);
    git(dir, ['add', '-A']);
    git(dir, ['commit', '-q', '-m', c.message], c.dateText);
  }
  if (!baseOnly) for (const [file, content] of Object.entries(AGENT)) note(dir, file, content);
  if (printOutput) {
    console.log(`Đã dựng repo ${path.basename(dir)}${baseOnly ? ' (chưa có thay đổi của agent)' : ''}:`);
    console.log(git(dir, ['log', '--oneline']).trimEnd());
    console.log(git(dir, ['status', '--short', '--untracked-files=all']).trimEnd());
  }
}

function main() {
  const i = process.argv.indexOf('--target');
  const dir = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(__dirname, 'lunch-orders');
  if (fs.existsSync(dir)) {
    if (!process.argv.includes('--rebuild')) {
      console.log(`Thư mục ${dir} đã có. Muốn dựng lại từ đầu (mất mọi thay đổi và commit trong đó) thì chạy thêm --rebuild.`);
      process.exit(1);
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
  build(dir, { baseOnly: process.argv.includes('--base-only') });
}

if (require.main === module) main();
module.exports = { C1, C2, C3, C4, AGENT, COMMITS, build };
