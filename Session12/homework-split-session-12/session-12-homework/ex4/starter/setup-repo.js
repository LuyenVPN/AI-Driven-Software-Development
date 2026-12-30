// Dựng repo lunch-orders cho Bài 4: bốn commit của Nam và commit "Task 1" đã qua điểm dừng (test của Nam nguyên vẹn,
// src/split.js đúng spec, cả bộ test xanh). Bạn viết test cốt lõi của Task 2 trên repo này.
//
//   node setup-repo.js              dựng starter/lunch-orders
//   node setup-repo.js --rebuild    dựng lại từ đầu (mất mọi thay đổi và commit trong lunch-orders)
//
// Tác giả và ngày cố định nên mã commit giống nhau trên mọi máy. Không sửa tệp này và lunch-orders-base.js.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { build } = require('./lunch-orders-base');

// src/split.js sau điểm dừng Task 1: chia ship theo số người (R1, R2), làm tròn lên đến bội 1.000 đ (R3).
const SPLIT_AFTER_TASK1 = `// Chia tiền cơm một ngày: mỗi người trả tiền món của mình cộng phần phí ship.
const { sameName } = require('./names');

function splitBill(orders, shipFee) {
  const people = [];
  for (const o of orders) {
    const p = people.find((x) => sameName(x.name, o.name));
    if (p) p.food += o.price;
    else people.push({ name: o.name.trim(), food: o.price });
  }
  const shipEach = people.length > 0 ? shipFee / people.length : 0;
  return people.map((p) => ({ name: p.name, amount: Math.ceil((p.food + shipEach) / 1000) * 1000 }));
}

module.exports = { splitBill };
`;

function git(dir, params, dateText) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Nam', GIT_AUTHOR_EMAIL: 'nam@example.com',
    GIT_COMMITTER_NAME: 'Nam', GIT_COMMITTER_EMAIL: 'nam@example.com', GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_DATE: dateText, GIT_COMMITTER_DATE: dateText };
  const r = spawnSync('git', ['-c', 'commit.gpgsign=false', ...params], { cwd: dir, env, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${params.join(' ')}: ${r.stderr}`);
  return r.stdout;
}

function main() {
  const dir = path.join(__dirname, 'lunch-orders');
  if (fs.existsSync(dir)) {
    if (!process.argv.includes('--rebuild')) {
      console.log(`Thư mục ${dir} đã có. Muốn dựng lại từ đầu (mất mọi thay đổi và commit trong đó) thì chạy thêm --rebuild.`);
      process.exit(1);
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
  build(dir, { baseOnly: true, printOutput: false });
  fs.writeFileSync(path.join(dir, 'src', 'split.js'), SPLIT_AFTER_TASK1);
  git(dir, ['add', '-A'], '2026-12-17T11:00:00+07:00');
  git(dir, ['commit', '-q', '-m', 'Task 1: phần tiền của từng người (đã qua điểm dừng)'], '2026-12-17T11:00:00+07:00');
  console.log('Đã dựng repo lunch-orders (đã có commit Task 1, chưa có test của Task 2):');
  console.log(git(dir, ['log', '--oneline'], '2026-12-17T11:00:00+07:00').trimEnd());
}

main();
