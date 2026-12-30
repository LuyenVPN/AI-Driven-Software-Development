// Tự kiểm Bài 3: một vòng đỏ – xanh cho Task 1 (foldText) trên repo todo-api.
//   node check-task1.mjs todo-api        (đứng trong thư mục ex3)
// Lấy cây tệp của từng commit ra thư mục tạm rồi chạy test ở đó, không đụng repo của bạn. Mất khoảng 20 giây.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  isRepo, findStart, classifyCommit, changedFiles, lineCounts, testsIn, readFileAt, listFiles, extractCommit,
  runTests, runCheck, redReason, readTable, sampleWrongVersions, git, Report, cleanTemp, BASE_COMMIT_TITLE,
} from './check.mjs';

const LOG = 'TASK1_LOG.md';
const TEXT = 'src/utils/text.js';
const EXISTING_TESTS = ['test/helpers.js', 'test/tasks.test.js', 'test/reports.test.js'];
const isStudentTest = t => /^test\/.+\.(c|m)?js$/.test(t) && !EXISTING_TESTS.includes(t);
const isForbidden = t => /^(data|scripts|tools)\//.test(t) || ['package.json', 'AGENTS.md', '.gitignore', ...EXISTING_TESTS].includes(t);
const isFilled = s => s !== undefined && s !== null && s.replace(/\.\.\./g, '').replace(/[|\s-]/g, '') !== '';
const dash = (md, name) => ((new RegExp(`^- ${name}[^:\\n]*:(.*)$`, 'm').exec(md) || [])[1] || '').trim();
const short = s => s.slice(0, 7);

const target = process.argv[2];
if (!target) { console.log('Cách dùng: node check-task1.mjs todo-api'); process.exit(2); }
const repo = path.resolve(target);
const report = new Report(`Tự kiểm Bài 3 (vòng đỏ – xanh cho Task 1) - repo ${repo}`);
const finish = () => { cleanTemp(); process.exit(report.print()); };

if (!report.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}. Dựng bằng: node starter/setup-repo.js`)) finish();
const x = findStart(repo);
const { commit } = x;
report.check(commit[0] && commit[0].title === BASE_COMMIT_TITLE && x.iPlan > 0 && x.planFile && x.specFile,
  'Repo do starter/setup-repo.js dựng: có commit Điểm xuất phát, Spec, Plan');
const iTest = commit.findIndex((c, i) => i > x.iPlan && x.iPlan > 0 && (p => p.kind === 'test' && p.k === 1)(classifyCommit(c)));
const iTask = commit.findIndex((c, i) => i > iTest && iTest > 0 && (p => p.kind === 'task' && p.k === 1)(classifyCommit(c)));
if (!report.check(iTest > 0 && iTask > 0, 'Có commit "Test 1: ..." rồi commit "Task 1: ..." sau commit Plan, đúng thứ tự',
  iTest < 0 ? 'Chưa có commit tên bắt đầu bằng "Test 1:" sau commit Plan.' : 'Chưa có commit tên bắt đầu bằng "Task 1:" sau commit Test 1.')) finish();

// Test 1: chỉ thêm test.
const testSha = commit[iTest].sha;
const prevSha = commit[iTest - 1].sha;
const changedT = changedFiles(repo, prevSha, testSha);
const outside = changedT.filter(t => !t.startsWith('test/') && t !== LOG);
const removed = lineCounts(repo, prevSha, testSha, 'test/').filter(d => d.removed > 0);
const testFiles = changedT.filter(isStudentTest);
const before = new Map(listFiles(repo, prevSha).filter(isStudentTest).map(t => [t, new Set(testsIn(readFileAt(repo, prevSha, t) || '').map(s => s.name))]));
const added = testFiles.flatMap(t => testsIn(readFileAt(repo, testSha, t) || '').filter(s => !(before.get(t) || new Set()).has(s.name)).map(s => ({ ...s, file: t })));
const noAssert = added.filter(t => !t.hasAssert);
const skipped = added.filter(t => t.skipped || t.onlyRun);
report.check(outside.length === 0 && removed.length === 0 && added.length >= 2 && noAssert.length === 0 && skipped.length === 0,
  `Test 1: chỉ thêm test trong test/ (kèm ${LOG}), ít nhất 2 test, test nào cũng có assert, không skip (đang có ${added.length} test)`,
  [outside.length ? `đổi ngoài test/: ${outside.join(', ')}` : '', removed.length ? `xóa dòng trong ${removed.map(d => d.file).join(', ')}` : '',
    added.length < 2 ? 'chưa đủ 2 test' : '', noAssert.length ? `không có assert: ${noAssert.map(t => `"${t.name}"`).join(', ')}` : '',
    skipped.length ? `bỏ qua: ${skipped.map(t => `"${t.name}"`).join(', ')}` : ''].filter(Boolean).join('; '));

const testDir = extractCommit(repo, testSha);
const red = testFiles.length ? runTests(testDir, testFiles) : { failed: 0, total: 0, passCount: 0, output: '' };
const reason = red.failed > 0 ? redReason(red.output) : null;
report.check(red.failed > 0 && reason && reason.build, `Test 1: chạy trên chính commit đó thì đỏ, đỏ đúng lý do${reason ? ` (${reason.line}: ${reason.explanation})` : ''}`,
  red.failed === 0 ? 'Test xanh khi chưa có code: test chưa canh hành vi mới, hoặc code đã có trước test.' : 'Đỏ vì lỗi trong tệp test. Sửa test cho tới khi đỏ vì thiếu tệp hay thiếu hàm.');

// Test 1 đúng spec: xanh trên bản foldText tham chiếu; bắt được bản sai cố ý.
const textVersions = sampleWrongVersions().filter(v => v.name !== 'done=maybe không báo lỗi');
const refText = sampleWrongVersions().find(v => v.name === 'done=maybe không báo lỗi').file[TEXT];
const wrongTexts = textVersions.filter(v => v.file[TEXT] !== refText);
const runWith = content => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ex3-ref-'));
  fs.cpSync(testDir, dir, { recursive: true });
  fs.writeFileSync(path.join(dir, ...TEXT.split('/')), content);
  const r = testFiles.length ? runTests(dir, testFiles) : { failed: 1, passCount: 0, results: [] };
  fs.rmSync(dir, { recursive: true, force: true });
  return r;
};
const onRef = runWith(refText);
report.check(testFiles.length > 0 && onRef.failed === 0 && onRef.passCount > 0, 'Test 1 xanh trên một bản foldText đúng spec (kết quả mong đợi viết đúng tiêu chí 2 đến 6)',
  `Đỏ trên bản đúng spec: ${onRef.results ? onRef.results.filter(r => !r.passed).map(r => `"${r.name}"`).slice(0, 3).join(', ') : ''}. Kết quả mong đợi lấy từ spec, viết tay.`);
const caught = wrongTexts.filter(v => runWith(v.file[TEXT]).failed > 0);
report.check(caught.length >= 2, `Test 1 đỏ trên ít nhất 2 trong ${wrongTexts.length} bản foldText sai cố ý (đang bắt ${caught.length})`,
  `Bản chưa bị bắt: ${wrongTexts.filter(v => !caught.includes(v)).map(v => v.name).join('; ')}`);

// Task 1: không đổi test/, chỉ đổi src/utils/text.js; npm run check xanh.
const taskSha = commit[iTask].sha;
const changedK = changedFiles(repo, commit[iTask - 1].sha, taskSha);
const testChanged = changedK.filter(t => t.startsWith('test/'));
const otherSrc = changedK.filter(t => t !== TEXT && t !== LOG);
report.check(testChanged.length === 0 && changedK.includes(TEXT) && otherSrc.length === 0,
  `Task 1: chỉ đổi ${TEXT} (kèm ${LOG}), không đổi test/`,
  testChanged.length ? `Commit Task 1 đổi test: ${testChanged.join(', ')}. Trả về bằng git restore trước khi commit.` : !changedK.includes(TEXT) ? `Commit chưa có ${TEXT}.` : `Tệp ngoài mục Files: ${otherSrc.join(', ')}`);
const checkRun = runCheck(extractCommit(repo, taskSha));
report.check(checkRun.passed && checkRun.skipped === 0, `Task 1: \`npm run check\` xanh trên commit đó (${checkRun.name} tests ${checkRun.total}, pass ${checkRun.passCount}, fail ${checkRun.failed}, skipped ${checkRun.skipped})`);

const head = commit.at(-1).sha;
const forbidden = changedFiles(repo, commit[0].sha, head).filter(isForbidden);
const docs = changedFiles(repo, commit[x.iPlan].sha, head).filter(t => t === x.planFile || t === x.specFile);
report.check(forbidden.length === 0 && docs.length === 0, 'Không đổi data/, scripts/, tools/, package.json, AGENTS.md, test có sẵn, spec, plan', `Đã đổi: ${[...forbidden, ...docs].join(', ')}`);
const status = git(repo, ['status', '--porcelain']).trim();
report.check(status === '', '`git status` sạch, mọi thay đổi đã commit', `Còn: ${status.split('\n').slice(0, 4).join('; ')}`);

const md = (readFileAt(repo, head, LOG) || '');
const headerOk = md && isFilled(dash(md, 'Antigravity IDE')) && isFilled(dash(md, 'Mô hình agent')) && isFilled(dash(md, 'Code của Task 1'));
const loop = readTable(md, 'Tệp test', 'Số test');
const loopRow = loop ? loop.row.filter(r => r.length >= 7 && r.slice(0, 7).every(isFilled)) : [];
const loopOk = loopRow.length >= 1 && /cannot find|not a function|error|lỗi/i.test(loopRow[0][2]) && /\d/.test(loopRow[0][3]) && /\d/.test(loopRow[0][6]);
const crit = readTable(md, 'Tên test', 'Tiêu chí của spec');
const critRows = crit ? crit.row.filter(r => isFilled(r[0]) && /\d/.test(r[1] || '')) : [];
report.check(headerOk && loopOk && critRows.length >= 2, `Nhật ký ${LOG} trong commit cuối: phần đầu đã điền, bảng vòng đỏ – xanh có dòng lỗi và số, bảng tiêu chí ít nhất 2 dòng (đang có ${critRows.length})`,
  !md ? `Chép starter/templates/${LOG} vào todo-api, điền rồi commit.` : !headerOk ? 'Phần đầu còn trống (bản IDE, mô hình, ai viết code).'
    : !loopOk ? 'Bảng vòng đỏ – xanh: điền đủ 7 cột; cột Dòng lỗi chép lỗi thật; cột Lượt gửi và npm run check ghi số.' : 'Bảng tiêu chí: mỗi test một dòng, ghi số tiêu chí.');

report.note(`Test 1 (${short(testSha)}): ${testFiles.join(', ') || 'không có tệp test'}; tests ${red.total}, pass ${red.passCount}, fail ${red.failed}${reason ? `; dòng lỗi: ${reason.line}` : ''}`);
report.note(`Task 1 (${short(taskSha)}): đổi ${changedK.join(', ')}; ${checkRun.name} tests ${checkRun.total}, pass ${checkRun.passCount}, fail ${checkRun.failed}`);
report.note(`Bản foldText sai cố ý test của bạn bắt được: ${caught.map(v => v.name).join('; ') || 'chưa bản nào'}`);
finish();
