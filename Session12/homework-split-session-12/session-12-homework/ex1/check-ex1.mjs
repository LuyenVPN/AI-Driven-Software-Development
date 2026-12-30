// Tự kiểm Bài 1 (đỏ đúng lý do hay sai lý do).
//   node check-ex1.mjs            kiểm thư mục chứa tệp này (ex1)
//   node check-ex1.mjs <thư mục>  kiểm một thư mục ex1 ở chỗ khác
// Không sửa tệp nào của bạn: test chạy trên bản sao ở thư mục tạm khi cần thêm code tham chiếu.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runTests, redReason, testsIn, readTable, sampleWrongVersions, Report, cleanTemp } from './check.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const exerciseDir = path.resolve(process.argv[2] || HERE);
const repo = path.join(exerciseDir, 'todo-api');
const DRAFTS = ['a-lowercase', 'b-letter-d', 'c-real-titles', 'd-spaces', 'e-no-diacritics'];
const ORIGINAL_COUNTS = { 'a-lowercase': 2, 'b-letter-d': 2, 'c-real-titles': 2, 'd-spaces': 2, 'e-no-diacritics': 2 };
const VERDICTS = ['Đỏ đúng lý do', 'Đỏ sai lý do', 'Xanh khi chưa có code'];
// Lời gọi assert có so với một giá trị (assert.ok không tính: nó xanh với mọi kết quả khác rỗng).
const COMPARE_RE = /\bassert\s*\.\s*(equal|strictEqual|deepEqual|deepStrictEqual|notEqual|notStrictEqual|match|throws)\s*\(/;
const relFile = name => `draft-tests/${name}.test.js`;
const nfc = s => (s || '').replace(/\r\n/g, '\n').normalize('NFC');
const isFilled = s => s !== undefined && s.replace(/\.\.\./g, '').trim() !== '';

const report = new Report(`Tự kiểm Bài 1 - thư mục ${exerciseDir}`);
const exitWith = code => { cleanTemp(); process.exit(code); };
if (!fs.existsSync(repo)) { console.log(`Không thấy thư mục ${repo}.`); exitWith(2); }

const sourceOf = name => { try { return nfc(fs.readFileSync(path.join(repo, relFile(name)), 'utf8')); } catch { return null; } };
const sources = Object.fromEntries(DRAFTS.map(n => [n, sourceOf(n)]));

report.check(!fs.existsSync(path.join(repo, 'src', 'utils', 'text.js')), 'Chưa có src/utils/text.js (bài này chỉ sửa test, không viết code)',
  'Xóa src/utils/text.js: có code thì không còn thấy test đỏ trước code.');
const missing = DRAFTS.filter(n => sources[n] === null);
report.check(missing.length === 0, 'Đủ năm tệp nháp trong draft-tests/, giữ nguyên tên tệp', `Không thấy: ${missing.map(relFile).join(', ')}`);

const lost = [];
const skipped = [];
const weak = [];
for (const n of DRAFTS.filter(x => sources[x] !== null)) {
  const items = testsIn(sources[n]);
  if (items.length < ORIGINAL_COUNTS[n]) lost.push(`${n} (còn ${items.length}/${ORIGINAL_COUNTS[n]} test)`);
  for (const t of items) {
    if (t.skipped || t.onlyRun) skipped.push(`${n}: "${t.name}"`);
    const s = sources[n];
    const start = s.indexOf(t.name);
    const next = items[items.indexOf(t) + 1];
    const body = s.slice(start, next ? s.indexOf(next.name, start + 1) : s.length);
    if (!COMPARE_RE.test(body)) weak.push(`${n}: "${t.name}"`);
  }
}
report.check(lost.length === 0 && skipped.length === 0, 'Không xóa test nào, không test nào bị bỏ qua (skip, todo, only)',
  [lost.length ? `Bớt test: ${lost.join(', ')}` : '', skipped.length ? `Bỏ qua: ${skipped.join(', ')}` : ''].filter(Boolean).join('; '));
report.check(weak.length === 0, 'Test nào cũng so kết quả với giá trị viết tay (assert.equal, assert.deepStrictEqual...; assert.ok không tính)',
  `Test chưa so với giá trị nào: ${weak.slice(0, 4).join('; ')}`);

const redProblems = [];
const redInfo = [];
for (const n of DRAFTS.filter(x => sources[x] !== null)) {
  const result = runTests(repo, [relFile(n)]);
  if (result.failed === 0) { redProblems.push(`${n}: xanh khi chưa có code (pass ${result.passCount})`); continue; }
  const reason = redReason(result.output);
  redInfo.push(`${n}: ${reason.line}`);
  if (!reason.build) redProblems.push(`${n}: đỏ sai lý do (${reason.line})`);
}
report.check(redProblems.length === 0 && missing.length === 0, 'Chạy từng tệp khi chưa có code: tệp nào cũng đỏ, đỏ đúng lý do', redProblems.join('; '));

// Bản tham chiếu đúng spec của foldText (lấy từ check.mjs): test đúng spec thì phải xanh hết trên bản này.
// Bản sai "done=maybe" chỉ đổi task-filter.js, nên text.js của nó là bản đúng.
const refText = sampleWrongVersions().find(v => v.name === 'done=maybe không báo lỗi').file['src/utils/text.js'];
const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'ex1-ref-'));
fs.cpSync(repo, copy, { recursive: true, filter: p => !p.includes('node_modules') });
fs.writeFileSync(path.join(copy, 'src', 'utils', 'text.js'), refText);
const greenProblems = [];
for (const n of DRAFTS.filter(x => sources[x] !== null)) {
  const result = runTests(copy, [relFile(n)]);
  if (result.failed > 0 || result.passCount === 0) {
    const names = result.results.filter(x => !x.passed).map(x => `"${x.name}"`).slice(0, 2).join(', ');
    greenProblems.push(`${n}: ${names || 'không chạy được'}`);
  }
}
fs.rmSync(copy, { recursive: true, force: true });
report.check(greenProblems.length === 0 && missing.length === 0, 'Trên một bản foldText đúng spec, cả năm tệp xanh hết (kết quả mong đợi đúng tiêu chí 2 đến 6)',
  `Đỏ trên bản đúng spec: ${greenProblems.join('; ')}. Xem lại kết quả mong đợi: lấy từ spec, viết tay, chữ thường, không dấu, đ thành d.`);

let md = null;
try { md = nfc(fs.readFileSync(path.join(exerciseDir, 'ex1.md'), 'utf8')); } catch { /* không có */ }
const table = md ? readTable(md, 'Tệp', 'Trước khi sửa') : null;
const rows = table ? table.row.filter(r => DRAFTS.includes((r[0] || '').replace(/`/g, '').replace(/\.test\.js$/, '').trim())) : [];
const unfilled = rows.filter(r => r.length < 5 || !r.slice(0, 5).every(isFilled));
const badVerdict = rows.filter(r => !VERDICTS.includes((r[1] || '').replace(/`/g, '').trim()));
report.check(rows.length === 5 && unfilled.length === 0 && badVerdict.length === 0,
  'ex1.md: bảng Phần A đủ 5 dòng, mỗi dòng điền đủ 5 cột, cột "Trước khi sửa" là một trong ba cụm',
  md === null ? 'Không mở được ex1.md.' : rows.length !== 5 ? `Bảng đọc được ${rows.length}/5 dòng (giữ cột đầu là tên tệp a-lowercase ... e-no-diacritics).`
    : unfilled.length ? `Dòng còn trống: ${unfilled.map(r => r[0]).join(', ')}` : `Cột "Trước khi sửa" chưa đúng ở: ${badVerdict.map(r => r[0]).join(', ')} (chỉ dùng: ${VERDICTS.join(', ')})`);
const partB = md ? (/Vì sao vẫn phải sửa\?(.*)$/m.exec(md) || [])[1] : '';
report.check(isFilled(partB || ''), 'ex1.md: Phần B đã trả lời (cùng dòng với câu hỏi)');

for (const line of redInfo) report.note(`Dòng lỗi khi chạy ${line}`);
exitWith(report.print());
