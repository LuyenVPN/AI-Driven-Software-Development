// Kiểm repo nộp của lab Session 12 (thực thi ba task đầu của plan theo TDD) theo bằng chứng trên repo:
// thứ tự commit, test chạy thật trên từng commit, phần thay đổi của test/, nhật ký. Không chấm câu chữ agent viết.
//
//   node check.mjs start todo-api                     kiểm điểm xuất phát (repo có spec, plan đạt chuẩn)
//   node check.mjs plan <tệp plan> [tệp spec]         kiểm một plan theo chuẩn buổi 8
//   node check.mjs red <tệp test> [tệp test ...]      chạy test, in số test, test đỏ và lý do đỏ (đứng trong repo)
//   node check.mjs lab todo-api                       kiểm repo lab (phần Bắt buộc)
//   node check.mjs advanced todo-api                  kiểm phần Nâng cao (test trường hợp biên)
//   node check.mjs review code-review/todo-sx         kiểm repo bài phản biện
//
// Đứng trong thư mục chứa check.mjs (thư mục starter, code-review nằm cạnh nó), trừ lệnh "red". Không sửa tệp này.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DAY = path.dirname(fileURLToPath(import.meta.url));
export const BASE_COMMIT_TITLE = 'Điểm xuất phát: todo-api có AGENTS.md';
const SPEC_DIR = 'docs/specs/';
const PLAN_DIR = 'docs/plans/';
const EXISTING_TESTS = ['test/helpers.js', 'test/tasks.test.js', 'test/reports.test.js'];
// Không commit nào của buổi này được đổi các tệp này (dữ liệu thật, công cụ của nhóm, test có sẵn).
const isForbiddenChange = t => /^(data|scripts|tools)\//.test(t) || ['package.json', 'AGENTS.md', '.gitignore', ...EXISTING_TESTS].includes(t);
const LOG_FILE = 'TDD_LOG.md';

// ---------- git ----------
export function git(repo, args, opt = {}) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
    cwd: repo, encoding: opt.buffer ? 'buffer' : 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024,
  });
}
export function isRepo(repo) {
  try {
    return fs.existsSync(path.join(repo, '.git')) && git(repo, ['rev-parse', '--is-inside-work-tree']).trim() === 'true';
  } catch { return false; }
}
export function getCommits(repo) {
  let output = '';
  try { output = git(repo, ['log', '--first-parent', '--reverse', '--format=%H%x1f%s']).trim(); } catch { return []; }
  if (!output) return [];
  return output.split('\n').map(d => { const [sha, title] = d.split('\x1f'); return { sha, title: (title || '').normalize('NFC') }; });
}
export const listFiles = (repo, sha) => git(repo, ['ls-tree', '-r', '--name-only', sha]).split('\n').filter(Boolean).map(t => t.normalize('NFC'));
export function readFileAt(repo, sha, file) {
  try { return git(repo, ['show', `${sha}:${file}`]).replace(/\r\n/g, '\n').normalize('NFC'); } catch { return null; }
}
export const changedFiles = (repo, a, b) => git(repo, ['diff', '--name-only', a, b]).split('\n').filter(Boolean).map(t => t.normalize('NFC'));
export const addedFiles = (repo, a, b) => git(repo, ['diff', '--name-only', '--diff-filter=A', a, b]).split('\n').filter(Boolean).map(t => t.normalize('NFC'));
// Số dòng thêm, bớt của từng tệp giữa hai commit.
export function lineCounts(repo, a, b, ...segments) {
  return git(repo, ['diff', '--numstat', a, b, '--', ...segments]).split('\n').filter(Boolean).map(d => {
    const [added, removed, file] = d.split('\t');
    return { added: Number(added) || 0, removed: Number(removed) || 0, file: file.normalize('NFC') };
  });
}

// Lấy cây tệp của một commit ra thư mục tạm (git archive, tự giải tar), không đụng tới repo của sinh viên.
function extractTar(buf, destination) {
  let i = 0;
  let longName = null;
  while (i + 512 <= buf.length) {
    const h = buf.subarray(i, i + 512);
    if (h.every(b => b === 0)) break;
    const readField = (a, n) => { const s = h.subarray(a, a + n).toString('utf8'); const k = s.indexOf('\0'); return k === -1 ? s : s.slice(0, k); };
    let name = readField(0, 100);
    const prefix = readField(345, 155);
    if (prefix) name = `${prefix}/${name}`;
    const found = parseInt(readField(124, 12).trim() || '0', 8);
    const kind = h[156] === 0 ? '0' : String.fromCharCode(h[156]);
    const content = buf.subarray(i + 512, i + 512 + found);
    i += 512 + Math.ceil(found / 512) * 512;
    if (kind === 'g') continue;
    if (kind === 'x') { const m = /\d+ path=([^\n]*)\n/.exec(content.toString('utf8')); longName = m ? m[1] : null; continue; }
    if (longName) { name = longName; longName = null; }
    const p = path.join(destination, ...name.split('/').filter(Boolean));
    if (kind === '5') fs.mkdirSync(p, { recursive: true });
    else if (kind === '0') { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); }
  }
}
const TEMP_DIRS = [];
export function extractCommit(repo, sha) {
  const destination = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-s12-'));
  TEMP_DIRS.push(destination);
  extractTar(git(repo, ['archive', '--format=tar', sha], { buffer: true }), destination);
  return destination;
}
export function cleanTemp() {
  for (const d of TEMP_DIRS.splice(0)) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* bỏ qua */ } }
}

// ---------- chạy test ----------
const normalize = s => (s || '').replace(/\r\n/g, '\n').normalize('NFC');
// Chạy node --test (TAP) trên các tệp; tep rỗng là chạy cả bộ như npm test.
export function runTests(dir, file = []) {
  const env = { ...process.env, NODE_OPTIONS: '', FORCE_COLOR: '0', NO_COLOR: '1' };
  delete env.TODO_DATA_DIR;
  delete env.TODO_TODAY;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...file], { cwd: dir, encoding: 'utf8', timeout: 180000, env });
  const output = normalize(`${r.stdout || ''}\n${r.stderr || ''}`);
  const number = name => { const m = new RegExp(`^# ${name} (\\d+)$`, 'm').exec(output); return m ? Number(m[1]) : 0; };
  const results = [];
  for (const m of output.matchAll(/^(\s*)(not ok|ok) \d+ - (.*?)(?: # (SKIP|TODO)\b.*)?$/gm)) {
    results.push({ after: m[1].length, passed: m[2] === 'ok', name: m[3].replace(/\\\\/g, '\\').replace(/\\#/g, '#'), kind: m[4] || '' });
  }
  return { exitCode: r.status, output, total: number('tests'), passCount: number('pass'), failed: number('fail'), skipped: number('skipped'), todo: number('todo'), results };
}
export function runCheck(dir) {
  const env = { ...process.env, NODE_OPTIONS: '' };
  delete env.TODO_DATA_DIR;
  delete env.TODO_TODAY;
  const namesCheck = spawnSync(process.execPath, [path.join('scripts', 'check-names.js')], { cwd: dir, encoding: 'utf8', env });
  const t = runTests(dir);
  const name = normalize(namesCheck.stdout).trim().split('\n')[0] || 'Kiểm tên: không chạy được';
  return { ...t, name, passed: namesCheck.status === 0 && t.exitCode === 0 && t.failed === 0 && t.total > 0 };
}

// Lý do đỏ: lỗi trong chính tệp test (gõ sai, thiếu require) là đỏ sai lý do; thiếu tệp, thiếu hàm, kết quả khác là đúng lý do.
export function redReason(output) {
  const t = normalize(output);
  const missingModules = [...t.matchAll(/Cannot find module '([^']+)'/g)].map(m => m[1]);
  const syntaxError = /SyntaxError[^\n]*/.exec(t);
  const references = /ReferenceError[^\n]*/.exec(t);
  const notAFunction = /TypeError[^\n]*is not a function[^\n]*/.exec(t) || /\n\s*error: '?([^\n']*is not a function[^\n']*)/.exec(t);
  const typeErr = /TypeError[^\n]*/.exec(t);
  const compare = /AssertionError|ERR_ASSERTION/.test(t);
  if (syntaxError) return { build: false, line: syntaxError[0].trim(), explanation: 'lỗi cú pháp trong tệp test' };
  if (references) return { build: false, line: references[0].trim(), explanation: 'tên chưa khai báo trong tệp test (thiếu require hoặc gõ sai)' };
  const wrongFile = missingModules.filter(m => !/(^|\/)src\//.test(m.replace(/\\/g, '/')));
  if (wrongFile.length) return { build: false, line: `Cannot find module '${wrongFile[0]}'`, explanation: 'tệp test require sai đường dẫn (không phải tệp trong src/)' };
  if (missingModules.length) return { build: true, line: `Cannot find module '${missingModules[0]}'`, explanation: 'tệp mã của task chưa có' };
  if (notAFunction) return { build: true, line: (notAFunction[1] || notAFunction[0]).trim(), explanation: 'hàm của task chưa có' };
  if (compare) return { build: true, line: 'AssertionError', explanation: 'kết quả khác kết quả mong đợi' };
  if (typeErr) return { build: true, line: typeErr[0].trim(), explanation: 'mã chưa làm được hành vi này' };
  return { build: true, line: (/\n\s*error: ([^\n]+)/.exec(t) || [, 'không đọc được dòng lỗi'])[1].trim(), explanation: 'lý do khác, đọc kỹ đầu ra' };
}

// ---------- đọc tệp test (không chạy) ----------
const RE_TEST = /(^|[^.\w$])(test|it)(\.(skip|todo|only))?\s*\(\s*(['"`])((?:\\.|(?!\5)[^\\])*)\5/gm;
// Các test trong một tệp: tên, có lời gọi assert không, có bị bỏ qua (skip, todo, only) không.
export function testsIn(src) {
  const s = normalize(src);
  const items = [...s.matchAll(RE_TEST)].map(m => ({ name: m[6], index: m.index, modifier: m[4] || '' }));
  return items.map((t, i) => {
    const body = s.slice(t.index, i + 1 < items.length ? items[i + 1].index : s.length);
    const header = body.slice(0, 400);
    return {
      name: t.name,
      hasAssert: /\bassert(\.\w+)?\s*\(/.test(body),
      assertCount: (body.match(/\bassert(\.\w+)?\s*\(/g) || []).length,
      skipped: t.modifier === 'skip' || t.modifier === 'todo' || /\{\s*(skip|todo)\s*:\s*(true|['"`])/.test(header) || /\bt\.(skip|todo)\s*\(/.test(body),
      onlyRun: t.modifier === 'only' || /\{\s*only\s*:\s*true/.test(header),
    };
  });
}
const countAsserts = src => (normalize(src).match(/\bassert(\.\w+)?\s*\(/g) || []).length;
const isTestFile = t => /^test\/.+\.(c|m)?js$/.test(t) && !EXISTING_TESTS.includes(t);

// ---------- Markdown (chép từ check.mjs của Session 08) ----------
const isFilled = o => o !== undefined && o !== null && o.replace(/\.\.\./g, '').replace(/[|\s-]/g, '') !== '';
export function parseSections(md) {
  const output = [];
  let current = { entry: 0, name: '', line: [] };
  let inCode = false;
  for (const line of normalize(md).split('\n')) {
    if (/^\s*```/.test(line)) inCode = !inCode;
    const h = !inCode && /^(#{1,4})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) { output.push(current); current = { entry: h[1].length, name: h[2].trim(), line: [] }; continue; }
    current.line.push(line);
  }
  output.push(current);
  return output;
}
function content(md, re) {
  const items = parseSections(md);
  const i = items.findIndex(m => m.entry > 0 && re.test(m.name));
  if (i === -1) return null;
  const line = [...items[i].line];
  for (let j = i + 1; j < items.length && items[j].entry > items[i].entry; j++) line.push(`${'#'.repeat(items[j].entry)} ${items[j].name}`, ...items[j].line);
  return line;
}
function listItems(line) {
  const y = [];
  let inCode = false;
  for (const d of line || []) {
    if (/^\s*```/.test(d)) { inCode = !inCode; if (y.length) y[y.length - 1] += `\n${d}`; continue; }
    if (inCode) { if (y.length) y[y.length - 1] += `\n${d}`; continue; }
    if (/^ {0,1}(\d+[.)]|[-*+])\s+\S/.test(d)) y.push(d.trim());
    else if (/^\s*\|/.test(d)) {
      if (/^\s*\|?\s*:?-{3,}/.test(d)) { y.pop(); continue; }
      y.push(d.trim());
    } else if (/^\s+\S/.test(d) && y.length) y[y.length - 1] += `\n${d.trim()}`;
  }
  return y.filter(x => isFilled(x.replace(/^(\d+[.)]|[-*+])\s+/, '')));
}
function splitCells(line) {
  const o = [];
  let current_cell = '';
  let inCode = false;
  for (const c of line.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (c === '`') inCode = !inCode;
    if (c === '|' && !inCode) { o.push(current_cell.trim()); current_cell = ''; } else current_cell += c;
  }
  o.push(current_cell.trim());
  return o;
}
export function readTable(md, firstColumn, secondColumn) {
  const line = normalize(md).split('\n');
  for (let i = 0; i < line.length - 1; i++) {
    if (!line[i].trim().startsWith('|')) continue;
    const header = splitCells(line[i]);
    if (header[0] !== firstColumn || (secondColumn && header[1] !== secondColumn) || !/^\|?\s*:?-{3,}/.test(line[i + 1].trim())) continue;
    const row = [];
    for (let j = i + 2; j < line.length && line[j].trim().startsWith('|'); j++) row.push(splitCells(line[j]));
    return { header, row };
  }
  return null;
}
const isRowFilled = (h, columnCount) => h.length >= columnCount && h.slice(0, columnCount).every(isFilled);
const dashValue = (md, name) => ((new RegExp(`^- ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^:\\n]*:(.*)$`, 'm').exec(normalize(md)) || [])[1] || '').trim();
const hasCommand = o => /`[^`]+`/.test(o || '');

// ---------- plan, spec (chuẩn buổi 8, chép từ check.mjs của Session 08) ----------
export function findQueries(text) {
  const output = [];
  for (const m of text.matchAll(/"(\/[a-z-]+(?:\/[^"?\s]*)?\?[^"]*)"|(?:^|[\s`(])(\/[a-z-]+(?:\/[^?\s`]*)?\?[^\s`"')]*)/g)) {
    const s = m[1] || m[2];
    const q = s.slice(s.indexOf('?') + 1);
    try { output.push({ pathText: s, params: [...new URLSearchParams(q.replace(/\+/g, '%2B'))] }); } catch { /* bỏ qua */ }
  }
  return output;
}
const RESULT_RE = /\b(HTTP\s*)?[1-5]\d\d\b|`\[\]`|\[\]|mã thoát|#\d|mảng rỗng|0 lỗi|qua hết|\bpass\b|không in gì|không đổi|INVALID_[A-Z]+/i;
const CONCRETE_RE = /#\d|mảng rỗng|đủ \d+ việc|việc:? (số )?\d|`\[\]`|\s\[\]|INVALID_[A-Z]+|mã lỗi|0 lỗi|qua hết|\bpass\b|không in gì|không đổi|mã thoát/i;
const COMMAND_RE = /`[^`]*(node |npm |curl |GET |POST |PATCH |\/tasks)[^`]*`/;
export function parseSpec(md) {
  const criteriaData = content(md, /tiêu chí chấp nhận|acceptance criteria/i);
  const criteria = listItems(criteriaData).map(text => ({ text, query: findQueries(text), checkable: COMMAND_RE.test(text) && RESULT_RE.test(text.replace(COMMAND_RE, ' ')) && CONCRETE_RE.test(text.replace(COMMAND_RE, ' ')) }));
  return { criteria };
}
const VAGUE_RE = /thấy ổn|chạy ổn|thấy đúng|hoạt động (tốt|đúng|ổn)|đảm bảo|kiểm tra (thủ công|bằng mắt|lại toàn bộ)|hợp lý|không có lỗi gì|works|looks (good|right)|as expected/i;
const CHECK_COMMAND_RE = /`\s*(node|npm|npx|git|grep|curl|bash|cat|ls|echo)\b[^`]*`/;
export function parsePlan(md) {
  const items = parseSections(md);
  const task = [];
  items.forEach((m, i) => {
    const h = /^(?:task|bước|phần|nhiệm vụ)\s*(\d+)\b\s*[:.\-–]?\s*(.*)$/i.exec(m.name.replace(/\*/g, ''));
    if (!h || m.entry < 2) return;
    const line = [...m.line];
    for (let j = i + 1; j < items.length && items[j].entry > m.entry; j++) line.push(`${'#'.repeat(items[j].entry)} ${items[j].name}`, ...items[j].line);
    task.push({ number: Number(h[1]), name: h[2].trim(), line });
  });
  for (const t of task) {
    const text = t.line.join('\n');
    t.check = [];
    t.line.forEach((d, i) => {
      if (/^\s*(\*\*)?(run|chạy|lệnh kiểm|lệnh)(\*\*)?\s*:/i.test(d) && CHECK_COMMAND_RE.test(d)) {
        const after = t.line.slice(i + 1, i + 4).join('\n');
        t.check.push({ command: (CHECK_COMMAND_RE.exec(d) || [''])[0], hasExpected: /^\s*(\*\*)?(expected|mong đợi|kết quả mong đợi|kết quả)(\*\*)?\s*:/im.test(after) });
      }
    });
    t.vague = t.line.filter(d => /(expected|mong đợi|kiểm tra|kết quả|verify|run|chạy)\s*:?/i.test(d)).filter(d => VAGUE_RE.test(d)).map(d => d.trim());
    t.hasCheck = t.check.some(k => k.hasExpected);
    t.wholeFeature = /toàn bộ|cả tính năng|tất cả|hoàn thiện|làm (chức năng|tính năng)|whole|entire|full feature|complete feature/i.test(t.name);
    t.references = [...text.split('\n').filter(d => !/produces|tạo ra/i.test(d) && /consumes|^[\s\-*]*(dùng|cần)\s*:|phụ thuộc|cần có|depends|sau khi/i.test(d)).join(' ').matchAll(/task\s*(\d+)/gi)].map(m => Number(m[1]));
  }
  const spec = (/docs\/specs\/[^\s`)"']+\.md/.exec(normalize(md)) || [null])[0];
  return { task, spec };
}
export function coverage(spec, planMarkdown) {
  const lower = normalize(planMarkdown).toLowerCase();
  const hasValue = g => { const x = g.trim().toLowerCase(); return !x || lower.includes(x) || lower.includes(encodeURIComponent(x).toLowerCase()) || lower.includes(x.replace(/ /g, '+')); };
  const considered = spec.criteria.filter(t => t.query.length);
  const covered = considered.filter(t => t.query.every(v => v.params.every(([k, g]) => lower.includes(k.toLowerCase()) && hasValue(g))));
  return { covered: covered.length, total: considered.length, uncovered: considered.filter(t => !covered.includes(t)) };
}
export function checkPlan(md, report, label = '', specMarkdown = null, fileExists = null) {
  const p = parsePlan(md);
  const number = p.task.map(t => t.number);
  const consecutive = number.length > 0 && number.every((n, i) => n === i + 1);
  report.check(p.task.length >= 2 && consecutive, `${label}có ít nhất 2 task, đánh số liên tiếp từ Task 1 (đang có ${p.task.length}: ${number.join(', ') || 'không'})`, 'Mỗi task một tiêu đề dạng "### Task 1: ...".');
  const missing = p.task.filter(t => !t.hasCheck);
  report.check(p.task.length > 0 && missing.length === 0, `${label}mỗi task có lệnh kiểm (dòng Run: hoặc Chạy: với lệnh trong backtick) và kết quả mong đợi (dòng Expected: hoặc Mong đợi:)`, `Task chưa có: ${missing.map(t => `Task ${t.number}`).join(', ')}`);
  const vague = p.task.filter(t => t.vague.length);
  report.check(vague.length === 0, `${label}không task nào kiểm bằng câu mơ hồ ("thấy ổn", "đảm bảo...", "kiểm tra lại toàn bộ")`, vague.map(t => `Task ${t.number}: "${t.vague[0].slice(0, 70)}"`).join('; '));
  const to = p.task.filter(t => t.wholeFeature);
  report.check(p.task.length >= 2 && to.length === 0, `${label}không task nào làm hoặc kiểm cả tính năng trong một lần`, to.map(t => `Task ${t.number}: "${t.name}"`).join('; '));
  const wrong = p.task.flatMap(t => t.references.filter(n => n >= t.number).map(n => `Task ${t.number} dùng Task ${n}`));
  report.check(wrong.length === 0, `${label}thứ tự phụ thuộc: task chỉ dùng thứ của task trước nó`, wrong.join('; '));
  if (specMarkdown) {
    report.check(p.spec && (!fileExists || fileExists(p.spec)), `${label}plan ghi đường dẫn tới spec trong docs/specs/ và tệp đó có thật (${p.spec || 'chưa ghi'})`);
    const covered = coverage(parseSpec(specMarkdown), md);
    report.check(covered.total > 0 && covered.covered * 2 >= covered.total, `${label}ít nhất một nửa tiêu chí của spec có lệnh kiểm trong plan (đang có ${covered.covered}/${covered.total})`,
      `Tiêu chí chưa có trong plan: ${covered.uncovered.slice(0, 4).map(t => (t.query[0] || {}).pathText).join(', ')}`);
  }
  return p;
}

// ---------- báo cáo ----------
export class Report {
  constructor(title) { this.title = title; this.entry = []; this.infoLines = []; }
  check(passed, name, hint = '') { this.entry.push({ passed: !!passed, name, hint }); return !!passed; }
  note(line) { this.infoLines.push(line); }
  print() {
    console.log(this.title);
    for (const m of this.entry) {
      console.log(`  ${m.passed ? 'Đạt     ' : 'Chưa đạt'}  ${m.name}`);
      if (!m.passed && m.hint) console.log(`            ${m.hint}`);
    }
    const passed = this.entry.filter(m => m.passed).length;
    console.log(`Kết quả: ${passed}/${this.entry.length} mục đạt.`);
    if (this.infoLines.length) {
      console.log('Thông tin thêm (không tính vào số mục):');
      for (const d of this.infoLines) console.log(`  ${d}`);
    }
    return passed === this.entry.length ? 0 : 1;
  }
}
function statusClean(repo, report) {
  const status = git(repo, ['status', '--porcelain']).trim();
  return report.check(status === '', '`git status` sạch, mọi thay đổi đã commit', `Còn: ${status.split('\n').slice(0, 5).join('; ')}`);
}
const short = sha => sha.slice(0, 7);

// ---------- điểm xuất phát ----------
const RE_SPEC = /^spec\b/i;
const RE_PLAN = /^plan\b(?!\s*tự viết)/i;
export function findStart(repo) {
  const commit = getCommits(repo);
  const iSpec = commit.findIndex(c => RE_SPEC.test(c.title));
  const iPlan = commit.findIndex((c, i) => i > iSpec && RE_PLAN.test(c.title));
  const planFile = iPlan > 0 ? addedFiles(repo, commit[iPlan - 1].sha, commit[iPlan].sha).find(t => t.startsWith(PLAN_DIR) && t.endsWith('.md')) : null;
  const specFile = iSpec > 0 ? addedFiles(repo, commit[iSpec - 1].sha, commit[iSpec].sha).find(t => t.startsWith(SPEC_DIR) && t.endsWith('.md')) : null;
  return { commit, iSpec, iPlan, planFile, specFile };
}
export function checkStart(repo, report) {
  if (!report.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}. Dựng repo bằng: node starter/setup-repo.js`)) return null;
  const x = findStart(repo);
  const { commit } = x;
  report.check(commit[0] && commit[0].title === BASE_COMMIT_TITLE, `Commit đầu là "${BASE_COMMIT_TITLE}" (repo do starter/setup-repo.js dựng)`);
  report.check(x.specFile && x.planFile, `Có commit "Spec ..." rồi commit "Plan ...", thêm tệp spec và tệp plan (${x.specFile || 'chưa có spec'}; ${x.planFile || 'chưa có plan'})`);
  if (!x.planFile || !x.specFile) return x;
  const head = commit.at(-1).sha;
  const planMarkdown = readFileAt(repo, head, x.planFile);
  const specMarkdown = readFileAt(repo, head, x.specFile);
  const headFiles = new Set(listFiles(repo, head));
  const p = checkPlan(planMarkdown || '', report, 'Plan: ', specMarkdown || '', t => headFiles.has(t));
  report.check(p.task.length >= 3, `Plan có ít nhất 3 task để làm ba task đầu (đang có ${p.task.length})`);
  const changed = changedFiles(repo, commit[0].sha, head).filter(t => /^(src|test|data)\//.test(t));
  report.check(changed.length === 0, 'Chưa có mã của tính năng: src/, test/, data/ giống điểm xuất phát', `Đã đổi: ${changed.slice(0, 5).join(', ')}`);
  statusClean(repo, report);
  report.note(`Plan: ${x.planFile} (commit ${short(commit[x.iPlan].sha)} "${commit[x.iPlan].title}"); spec: ${x.specFile}`);
  p.task.slice(0, 3).forEach(t => report.note(`Task ${t.number}: ${t.name}`));
  return x;
}

// ---------- repo lab ----------
const RE_TEST_K = /^test\s*([1-9])\b/i;
const RE_TASK_K = /^task\s*([1-9])\b/i;
const RE_FIX_TEST = /^sửa test\s*([1-9])?/i;
const RE_EDGE_TEST = /^test biên/i;
export function classifyCommit(c) {
  if (RE_EDGE_TEST.test(c.title)) return { kind: 'edge' };
  if (RE_FIX_TEST.test(c.title)) return { kind: 'fix-test', k: Number((RE_FIX_TEST.exec(c.title) || [])[1]) || null };
  const t = RE_TEST_K.exec(c.title);
  if (t) return { kind: 'test', k: Number(t[1]) };
  const k = RE_TASK_K.exec(c.title);
  if (k) return { kind: 'task', k: Number(k[1]) };
  return { kind: 'other' };
}
// Vị trí các commit Test k, Task k (k = 1..3) sau commit Plan, theo đúng thứ tự Test 1 < Task 1 < Test 2 < ...
export function findTdd(repo) {
  const x = findStart(repo);
  const { commit } = x;
  const positions = {};
  let fromIndex = x.iPlan;
  let inOrder = x.iPlan > 0;
  for (const k of [1, 2, 3]) {
    for (const kind of ['test', 'task']) {
      const i = commit.findIndex((c, j) => j > fromIndex && (() => { const p = classifyCommit(c); return p.kind === kind && p.k === k; })());
      positions[`${kind}${k}`] = i;
      if (i === -1) inOrder = false; else fromIndex = i;
    }
  }
  return { ...x, positions, inOrder };
}
// Test của sinh viên trong một commit: mọi tệp test (trừ test có sẵn), kèm danh sách test đọc được.
function studentTests(repo, sha) {
  const output = new Map();
  for (const t of listFiles(repo, sha).filter(isTestFile)) output.set(t, testsIn(readFileAt(repo, sha, t) || ''));
  return output;
}
// Test mới thêm ở commit i so với commit i-1.
function newTests(repo, commit, i) {
  const before = studentTests(repo, commit[i - 1].sha);
  const after = studentTests(repo, commit[i].sha);
  const added = [];
  for (const [file, items] of after) {
    const old = new Set((before.get(file) || []).map(t => t.name));
    for (const t of items) if (!old.has(t.name)) added.push({ ...t, file });
  }
  return added;
}

export function checkLab(repo, report) {
  if (!report.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}.`)) return report;
  const r = findTdd(repo);
  const { commit, positions } = r;
  report.check(commit[0] && commit[0].title === BASE_COMMIT_TITLE, `Commit đầu là "${BASE_COMMIT_TITLE}" (repo do starter/setup-repo.js dựng)`);
  if (!report.check(r.iPlan > 0 && r.planFile && r.specFile, `Có commit "Spec ..." và "Plan ..." làm điểm xuất phát (${r.planFile || 'chưa có plan'})`)) return report;
  const name = ['test1', 'task1', 'test2', 'task2', 'test3', 'task3'];
  report.check(r.inOrder, 'Có đủ sáu commit Test 1, Task 1, Test 2, Task 2, Test 3, Task 3 sau commit Plan, đúng thứ tự',
    `Tìm thấy: ${name.map(t => `${t.replace(/(\d)/, ' $1').replace(/^t/, 'T')} ${positions[t] === -1 ? 'chưa có' : `ở vị trí ${positions[t] + 1}`}`).join('; ')}. Tên commit bắt đầu bằng "Test 1:", "Task 1:"...`);
  // Mọi commit đổi src/ hay test/ sau Plan phải là commit Test, Task, Sửa test hoặc Test biên.
  const oddCommits = [];
  const fixTest = [];
  for (let i = r.iPlan + 1; i < commit.length; i++) {
    const changed = changedFiles(repo, commit[i - 1].sha, commit[i].sha);
    const p = classifyCommit(commit[i]);
    if (p.kind === 'other' && changed.some(t => /^(src|test)\//.test(t))) oddCommits.push(`${short(commit[i].sha)} "${commit[i].title}"`);
    if (p.kind === 'fix-test') fixTest.push(i);
  }
  report.check(oddCommits.length === 0, 'Mọi commit đổi src/ hay test/ sau Plan đều mang tên Test k, Task k (hoặc Sửa test k, Test biên)', `Commit lạ: ${oddCommits.slice(0, 3).join('; ')}`);

  const redResults = {};
  for (const k of [1, 2, 3]) {
    const iTest = positions[`test${k}`];
    const iTask = positions[`task${k}`];
    // Test k: chỉ thêm test.
    if (iTest > 0) {
      const changed = changedFiles(repo, commit[iTest - 1].sha, commit[iTest].sha);
      const outside = changed.filter(t => !t.startsWith('test/') && t !== LOG_FILE);
      const removed = lineCounts(repo, commit[iTest - 1].sha, commit[iTest].sha, 'test/').filter(d => d.removed > 0);
      const old = changed.filter(t => EXISTING_TESTS.includes(t));
      const added = newTests(repo, commit, iTest);
      const withoutAssert = added.filter(t => !t.hasAssert);
      const skipped = added.filter(t => t.skipped || t.onlyRun);
      report.check(outside.length === 0 && removed.length === 0 && old.length === 0 && added.length >= 2 && withoutAssert.length === 0 && skipped.length === 0,
        `Test ${k}: chỉ thêm test trong test/ (kèm ${LOG_FILE}), không xóa dòng nào, ít nhất 2 test mới, test nào cũng có assert (đang có ${added.length} test mới)`,
        [outside.length ? `đổi ngoài test/: ${outside.join(', ')}` : '', removed.length ? `xóa dòng trong: ${removed.map(d => d.file).join(', ')}` : '', old.length ? `sửa test có sẵn: ${old.join(', ')}` : '',
          added.length < 2 ? 'chưa đủ 2 test mới' : '', withoutAssert.length ? `test không có assert: ${withoutAssert.map(t => `"${t.name}"`).join(', ')}` : '',
          skipped.length ? `test có skip, todo hay only: ${skipped.map(t => `"${t.name}"`).join(', ')}` : ''].filter(Boolean).join('; '));
      // Test k phải đỏ trên chính commit đó, đúng lý do.
      const dir = extractCommit(repo, commit[iTest].sha);
      const taskFiles = changed.filter(isTestFile);
      const result = taskFiles.length ? runTests(dir, taskFiles) : { failed: 0, total: 0, passCount: 0, output: '' };
      const reason = result.failed > 0 ? redReason(result.output) : null;
      redResults[k] = { result, reason, taskFiles };
      report.check(result.failed > 0 && reason && reason.build, `Test ${k}: chạy trên chính commit đó thì đỏ, đỏ đúng lý do${reason ? ` (${reason.line}: ${reason.explanation})` : ''}`,
        result.failed === 0 ? `Test của commit này xanh ngay khi chưa có code (tests ${result.total}, pass ${result.passCount}): test không canh hành vi mới, hoặc code đã có trước test.`
          : 'Đỏ vì lỗi trong chính tệp test. Sửa test cho tới khi đỏ vì thiếu tính năng, rồi mới commit (git commit --amend nếu commit này chưa giao agent).');
      report.note(`Test ${k} (${short(commit[iTest].sha)}): ${taskFiles.join(', ') || 'không có tệp test'}; tests ${result.total}, pass ${result.passCount}, fail ${result.failed}${reason ? `; dòng lỗi: ${reason.line}` : ''}`);
    } else {
      report.check(false, `Test ${k}: chỉ thêm test trong test/ (kèm ${LOG_FILE}), không xóa dòng nào, ít nhất 2 test mới, test nào cũng có assert`, `Chưa có commit "Test ${k}: ..." đúng thứ tự.`);
      report.check(false, `Test ${k}: chạy trên chính commit đó thì đỏ, đỏ đúng lý do`, `Chưa có commit "Test ${k}: ...".`);
    }
    if (iTask > 0) {
      const changed = changedFiles(repo, commit[iTask - 1].sha, commit[iTask].sha);
      const changedTestFiles = changed.filter(t => t.startsWith('test/'));
      const src = changed.filter(t => t.startsWith('src/'));
      report.check(changedTestFiles.length === 0 && src.length > 0, `Task ${k}: không đổi test/, có đổi mã trong src/ (${src.join(', ') || 'không có'})`,
        changedTestFiles.length ? `Commit Task ${k} đổi test: ${changedTestFiles.join(', ')}. Agent không được sửa test; trả lại bằng git restore trước khi commit.` : 'Commit chưa có mã trong src/.');
      const dir = extractCommit(repo, commit[iTask].sha);
      const checkRun = runCheck(dir);
      const taskFiles = redResults[k] ? redResults[k].taskFiles : [];
      const ownPlanRun = taskFiles.length ? runTests(dir, taskFiles) : null;
      report.check(checkRun.passed && (!ownPlanRun || (ownPlanRun.failed === 0 && ownPlanRun.passCount > 0)), `Task ${k}: \`npm run check\` xanh trên commit đó (${checkRun.name} tests ${checkRun.total}, pass ${checkRun.passCount}, fail ${checkRun.failed}${checkRun.skipped ? `, skipped ${checkRun.skipped}` : ''})`,
        checkRun.passed ? 'Test của commit Test chưa xanh.' : 'Kiểm tên phải 0 lỗi và mọi test qua.');
      report.note(`Task ${k} (${short(commit[iTask].sha)}): đổi ${changed.join(', ')}; ${checkRun.name} tests ${checkRun.total}, pass ${checkRun.passCount}, fail ${checkRun.failed}, skipped ${checkRun.skipped}`);
    } else {
      report.check(false, `Task ${k}: không đổi test/, có đổi mã trong src/`, `Chưa có commit "Task ${k}: ..." đúng thứ tự.`);
      report.check(false, `Task ${k}: \`npm run check\` xanh trên commit đó`, `Chưa có commit "Task ${k}: ...".`);
    }
  }

  // Không nới lỏng: sau commit Test, chỉ commit Test hoặc Sửa test được đổi test/; Sửa test không bớt assert, không thêm skip.
  const head = commit.at(-1).sha;
  const looseningErrors = [];
  for (let i = r.iPlan + 1; i < commit.length; i++) {
    const p = classifyCommit(commit[i]);
    const changedTests = changedFiles(repo, commit[i - 1].sha, commit[i].sha).filter(t => t.startsWith('test/'));
    if (!changedTests.length) continue;
    if (p.kind === 'task' || p.kind === 'other') looseningErrors.push(`${short(commit[i].sha)} "${commit[i].title}" đổi ${changedTests.join(', ')}`);
    if (p.kind === 'fix-test') {
      for (const t of changedTests) {
        const a = countAsserts(readFileAt(repo, commit[i - 1].sha, t) || '');
        const b = countAsserts(readFileAt(repo, commit[i].sha, t) || '');
        if (b < a) looseningErrors.push(`${short(commit[i].sha)} "${commit[i].title}": ${t} bớt assert (${a} → ${b})`);
      }
      report.note(`Sửa test ${short(commit[i].sha)} "${commit[i].title}": ${changedTests.join(', ')} (giảng viên đọc lý do trong nhật ký)`);
    }
  }
  const skippedAtEnd = [...studentTests(repo, head)].flatMap(([file, items]) => items.filter(t => t.skipped || t.onlyRun).map(t => `${file}: "${t.name}"`));
  report.check(looseningErrors.length === 0 && skippedAtEnd.length === 0, 'Test không bị nới lỏng: test/ chỉ đổi ở commit Test (hoặc Sửa test không bớt assert), commit cuối không có test skip, todo, only',
    [...looseningErrors, ...skippedAtEnd.map(x => `bỏ qua: ${x}`)].slice(0, 4).join('; '));
  const forbidden = changedFiles(repo, commit[0].sha, head).filter(isForbiddenChange);
  const changedDocs = r.iPlan > 0 ? changedFiles(repo, commit[r.iPlan].sha, head).filter(t => t === r.planFile || t === r.specFile) : [];
  report.check(forbidden.length === 0 && changedDocs.length === 0, 'Không đổi dữ liệu và tệp cấm: data/, scripts/, tools/, package.json, AGENTS.md, test có sẵn, spec và plan',
    `Đã đổi: ${[...forbidden, ...changedDocs].slice(0, 6).join(', ')}`);
  statusClean(repo, report);
  checkLog(readFileAt(repo, head, LOG_FILE), report);
  return report;
}

export function checkLog(md, report) {
  if (!report.check(md !== null && isFilled(dashValue(md, 'Antigravity IDE')) && isFilled(dashValue(md, 'Mô hình agent')) && isFilled(dashValue(md, 'Plan dùng')),
    `Nhật ký: có ${LOG_FILE} trong commit cuối, ghi bản Antigravity IDE, mô hình agent và plan dùng`,
    md === null ? `Chép starter/templates/${LOG_FILE} vào repo, điền rồi commit.` : 'Dòng còn trống.')) {
    if (md === null) { report.check(false, 'Nhật ký: bảng Ba vòng đỏ – xanh'); report.check(false, 'Nhật ký: bảng Test canh tiêu chí nào của spec'); return; }
  }
  const b = readTable(md, 'Task', 'Tệp test của mình');
  const row = b ? b.row.filter(h => /^[1-3]$/.test(h[0].trim())) : [];
  const complete = row.length === 3 && row.every(h => isRowFilled(h, 8));
  const hasError = row.every(h => /cannot find|not a function|error|lỗi|assert|undefined|null/i.test(h[3]));
  const hasNumber = row.every(h => /\d/.test(h[4]));
  report.check(complete && hasError && hasNumber, 'Nhật ký: bảng Ba vòng đỏ – xanh đủ 3 dòng, có dòng lỗi khi đỏ và số lượt gửi cho agent',
    !complete ? 'Bảng cần đủ ba dòng Task 1, 2, 3 và tám cột đã điền.' : !hasError ? 'Cột "Dòng lỗi khi đỏ" chép dòng lỗi thật (ví dụ Cannot find module ...).' : 'Cột "Lượt gửi cho agent" ghi số.');
  const criteriaData = readTable(md, 'Tên test', 'Task');
  const criteriaRows = criteriaData ? criteriaData.row.filter(h => isRowFilled(h, 3) && /\d/.test(h[2])) : [];
  report.check(criteriaRows.length >= 6, `Nhật ký: bảng Test canh tiêu chí nào của spec có ít nhất 6 dòng, mỗi dòng ghi số tiêu chí (đang có ${criteriaRows.length})`);
}

// ---------- Nâng cao: test trường hợp biên, chạy trên bản sai cố ý ----------
// Bản tham chiếu theo plan mẫu (Task 1 đến 3) để tạo bản sai cố ý; dùng khi repo có đúng ba hàm của plan mẫu.
const REF_TEXT = `// Chuẩn hóa chữ để tìm (bản tham chiếu của bộ kiểm).
const { cleanTitle } = require('./input');

function foldText(text) {
  const clean = cleanTitle(text);
  if (clean === null) return '';
  return clean
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

module.exports = { foldText };
`;
const REF_FILTER = `// Đọc tham số và lọc danh sách việc (bản tham chiếu của bộ kiểm).
const { parseId, parseFlag } = require('./input');
const { isValidDate } = require('./date');
const { foldText } = require('./text');

const ALLOWED = ['q', 'done', 'assignee_id', 'due_from', 'due_to'];

function parseTaskFilter(query) {
  const unknown = [...new Set(query.keys())].filter(k => !ALLOWED.includes(k));
  if (unknown.length) return { error: \`Tham số không hỗ trợ: \${unknown.join(', ')}. Dùng \${ALLOWED.join(', ')}.\` };
  const filter = { q: query.get('q') ?? '', done: null, assigneeId: null, dueFrom: null, dueTo: null };
  if (query.has('done')) {
    filter.done = parseFlag(query.get('done'));
    if (filter.done === undefined) return { error: 'Tham số done chỉ nhận true hoặc false.' };
  }
  if (query.has('assignee_id')) {
    filter.assigneeId = parseId(query.get('assignee_id'));
    if (filter.assigneeId === null) return { error: 'assignee_id phải là số nguyên dương.' };
  }
  for (const [name, key] of [['due_from', 'dueFrom'], ['due_to', 'dueTo']]) {
    if (!query.has(name)) continue;
    filter[key] = query.get(name);
    if (!isValidDate(filter[key])) return { error: \`\${name} phải là ngày có thật, dạng YYYY-MM-DD.\` };
  }
  if (filter.dueFrom && filter.dueTo && filter.dueFrom > filter.dueTo) return { error: 'due_from phải trước hoặc bằng due_to.' };
  return { filter };
}

function filterTasks(tasks, filter) {
  const q = foldText(filter.q);
  return tasks.filter(t =>
    (q === '' || foldText(t.title).includes(q)) &&
    (filter.done === null || t.done === filter.done) &&
    (filter.assigneeId === null || t.assignee_id === filter.assigneeId) &&
    (filter.dueFrom === null || (t.due_date !== null && t.due_date >= filter.dueFrom)) &&
    (filter.dueTo === null || (t.due_date !== null && t.due_date <= filter.dueTo)));
}

module.exports = { parseTaskFilter, filterTasks };
`;
const T = 'src/utils/text.js';
const F = 'src/utils/task-filter.js';
// [tên bản sai, tệp, chuỗi tìm, chuỗi thay]
export const SAMPLE_WRONG_VERSIONS = [
  ['không đổi đ thành d', T, ".replace(/đ/g, 'd')\n    .replace(/Đ/g, 'D')\n", ''],
  ['không bỏ dấu tiếng Việt', T, ".normalize('NFD')\n    .replace(/[\\u0300-\\u036f]/g, '')\n", ''],
  ['chỉ bỏ khoảng trắng đầu cuối, không gộp khoảng trắng giữa', T, "const clean = cleanTitle(text);\n  if (clean === null) return '';", "if (typeof text !== 'string' || text.trim() === '') return '';\n  const clean = text.trim();"],
  ['không bỏ khoảng trắng nào (ô tìm chỉ có dấu cách không còn là rỗng)', T, "const clean = cleanTitle(text);\n  if (clean === null) return '';", "if (typeof text !== 'string' || text === '') return '';\n  const clean = text;"],
  ['tham số lạ chỉ báo lỗi khi không đi cùng tham số đúng', F, 'const unknown = [...new Set(query.keys())].filter(k => !ALLOWED.includes(k));', 'const keys = [...new Set(query.keys())];\n  const unknown = keys.some(k => ALLOWED.includes(k)) ? [] : keys;'],
  ['done=maybe không báo lỗi', F, "if (filter.done === undefined) return { error: 'Tham số done chỉ nhận true hoặc false.' };", 'if (filter.done === undefined) filter.done = null;'],
  ['assignee_id rỗng không báo lỗi', F, 'if (filter.assigneeId === null) return', "if (filter.assigneeId === null && query.get('assignee_id') !== '') return"],
  ['assignee_id nhận số 0', F, "filter.assigneeId = parseId(query.get('assignee_id'));", "filter.assigneeId = /^\\d+$/.test(query.get('assignee_id')) ? Number(query.get('assignee_id')) : null;"],
  ['assignee_id không có trong nhóm báo lỗi thay vì trả mảng rỗng', F, "if (filter.assigneeId === null) return { error: 'assignee_id phải là số nguyên dương.' };",
    "if (filter.assigneeId === null) return { error: 'assignee_id phải là số nguyên dương.' };\n    if (!require('../store').readMembers().some(m => m.id === filter.assigneeId)) return { error: 'Không có thành viên này.' };"],
  ['ngày chỉ kiểm dạng YYYY-MM-DD, nhận cả ngày không có thật', F, 'if (!isValidDate(filter[key]))', 'if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(filter[key]))'],
  ['chỉ kiểm ngày của due_from, bỏ qua due_to', F, 'if (!isValidDate(filter[key]))', "if (name === 'due_from' && !isValidDate(filter[key]))"],
  ['không báo lỗi khoảng hạn ngược', F, "if (filter.dueFrom && filter.dueTo && filter.dueFrom > filter.dueTo) return { error: 'due_from phải trước hoặc bằng due_to.' };\n", ''],
  ['khoảng hạn một ngày (due_from bằng due_to) bị coi là ngược', F, 'filter.dueFrom > filter.dueTo', 'filter.dueFrom >= filter.dueTo'],
  ['nhiều bộ lọc chỉ cần thỏa một', F, "(q === '' || foldText(t.title).includes(q)) &&", "(q === '' || foldText(t.title).includes(q)) ||"],
  ['tìm trong tên việc không bỏ dấu', F, 'foldText(t.title).includes(q)', 't.title.toLowerCase().includes(q)'],
  ['lọc theo hạn giữ cả việc chưa có hạn', F, '(t.due_date !== null && t.due_date >= filter.dueFrom)) &&\n    (filter.dueTo === null || (t.due_date !== null && t.due_date <= filter.dueTo)', '(t.due_date === null || t.due_date >= filter.dueFrom)) &&\n    (filter.dueTo === null || (t.due_date === null || t.due_date <= filter.dueTo)'],
  ['due_from không tính ngày đầu', F, 't.due_date >= filter.dueFrom', 't.due_date > filter.dueFrom'],
  ['due_to không tính ngày cuối', F, 't.due_date <= filter.dueTo', 't.due_date < filter.dueTo'],
];
export function sampleWrongVersions() {
  return SAMPLE_WRONG_VERSIONS.map(([name, file, search, replacement]) => {
    const original = file === T ? REF_TEXT : REF_FILTER;
    if (!original.includes(search)) throw new Error(`Bản sai "${name}" không áp được`);
    return { name, file: { [T]: REF_TEXT, [F]: REF_FILTER, [file]: original.replace(search, replacement) } };
  });
}
// Bản sai sinh tự động (plan riêng): đổi từng chỗ một trong các tệp src/ mà Task 1 đến 3 đã đổi.
const OPERATORS = [
  [/\.trim\(\)/g, () => '', 'bỏ .trim()'],
  [/\.toLowerCase\(\)/g, () => '', 'bỏ .toLowerCase()'],
  [/\.normalize\((['"])NF[DC]\1\)/g, () => '', 'bỏ .normalize()'],
  [/<=/g, () => '<', 'đổi <= thành <'],
  [/>=/g, () => '>', 'đổi >= thành >'],
  [/(?<![=<>!-])<(?![=<])/g, () => '<=', 'đổi < thành <='],
  [/(?<![=<>!-])>(?![=>])/g, () => '>=', 'đổi > thành >='],
  [/&&/g, () => '||', 'đổi && thành ||'],
  [/\|\|/g, () => '&&', 'đổi || thành &&'],
  [/===/g, () => '!==', 'đổi === thành !=='],
  [/!==/g, () => '===', 'đổi !== thành ==='],
  [/\.includes\(/g, () => '.startsWith(', 'đổi .includes( thành .startsWith('],
  [/!(?=[A-Za-z_$(])/g, () => '', 'bỏ dấu phủ định !'],
];
function inComment(src, index) {
  const lineStart = src.lastIndexOf('\n', index - 1) + 1;
  const before = src.slice(lineStart, index);
  return /^\s*(\/\/|\*)/.test(before) || /(^|\s)\/\/\s/.test(before);
}
export function autoWrongVersions(srcFile, maxParallel = 60) {
  const output = [];
  for (const [file, src] of Object.entries(srcFile)) {
    const one = [];
    // Bỏ từng lời gọi .replace(...) một.
    for (const m of src.matchAll(/\.replace\(/g)) {
      if (inComment(src, m.index)) continue;
      let after = 0;
      let j = m.index + '.replace'.length;
      for (; j < src.length; j++) { if (src[j] === '(') after++; else if (src[j] === ')') { after--; if (after === 0) break; } }
      one.push({ name: `${file} dòng ${src.slice(0, m.index).split('\n').length}: bỏ ${src.slice(m.index, Math.min(j + 1, m.index + 40))}`, content: src.slice(0, m.index) + src.slice(j + 1) });
    }
    for (const [re, replacement, description] of OPERATORS) {
      for (const m of src.matchAll(re)) {
        if (inComment(src, m.index)) continue;
        one.push({ name: `${file} dòng ${src.slice(0, m.index).split('\n').length}: ${description}`, content: src.slice(0, m.index) + replacement() + src.slice(m.index + m[0].length) });
      }
    }
    output.push(...one.map(x => ({ name: x.name, file: { [file]: x.content } })));
  }
  // Lấy rải đều khi quá nhiều.
  if (output.length <= maxParallel) return output;
  const step = output.length / maxParallel;
  return Array.from({ length: maxParallel }, (_, i) => output[Math.floor(i * step)]);
}
// Chạy test của sinh viên trên từng bản sai: test nào đỏ trên bản sai nào.
export function runWrongVersion(baseDir, wrongVersion, testFile, nameByFile) {
  const results = [];
  for (const b of wrongVersion) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ban-sai-s12-'));
    TEMP_DIRS.push(dir);
    fs.cpSync(baseDir, dir, { recursive: true });
    for (const [file, content] of Object.entries(b.file)) fs.writeFileSync(path.join(dir, ...file.split('/')), content);
    const broken = Object.keys(b.file).some(file => spawnSync(process.execPath, ['--check', file], { cwd: dir }).status !== 0);
    if (broken) { results.push({ name: b.name, broken: true, red: new Set() }); continue; }
    const result = runTests(dir, testFile);
    const byName = new Set();
    for (const x of result.results.filter(x => !x.passed)) {
      const otherFile = testFile.find(t => x.name.replace(/\\/g, '/') === t);
      if (otherFile) for (const t of nameByFile.get(otherFile) || []) byName.add(`${otherFile}|${t}`);
      else for (const t of testFile) if ((nameByFile.get(t) || []).includes(x.name)) byName.add(`${t}|${x.name}`);
    }
    results.push({ name: b.name, broken: false, red: byName });
    fs.rmSync(dir, { recursive: true, force: true });
  }
  return results;
}
export function hasAllSampleFunctions(dir) {
  const r = spawnSync(process.execPath, ['-e', "const a=require('./src/utils/text'),b=require('./src/utils/task-filter');process.exit(typeof a.foldText==='function'&&typeof b.parseTaskFilter==='function'&&typeof b.filterTasks==='function'?0:1)"], { cwd: dir });
  return r.status === 0;
}
// Bộ bản sai dùng cho một repo: bản sai cố định (plan mẫu) khi test xanh trên bản tham chiếu, không thì bản sai tự động.
export function pickWrongVersions(repo, r, dir, testFile) {
  if (hasAllSampleFunctions(dir)) {
    const attempt = fs.mkdtempSync(path.join(os.tmpdir(), 'tham-chieu-s12-'));
    TEMP_DIRS.push(attempt);
    fs.cpSync(dir, attempt, { recursive: true });
    fs.writeFileSync(path.join(attempt, ...T.split('/')), REF_TEXT);
    fs.writeFileSync(path.join(attempt, ...F.split('/')), REF_FILTER);
    const result = runTests(attempt, testFile);
    if (result.failed === 0 && result.passCount > 0) return { method: 'cố định theo plan mẫu', items: sampleWrongVersions() };
  }
  const original = r.positions.task3 > 0 ? r.commit[r.positions.task3].sha : r.commit.at(-1).sha;
  const srcFile = {};
  for (const t of changedFiles(repo, r.commit[r.iPlan].sha, original).filter(x => /^src\/.+\.js$/.test(x))) srcFile[t] = readFileAt(repo, original, t);
  return { method: 'sinh tự động từ mã của Task 1 đến 3', items: autoWrongVersions(srcFile) };
}

export function checkAdvanced(repo, report) {
  if (!report.check(isRepo(repo), 'Thư mục là một repo git')) return report;
  const r = findTdd(repo);
  const { commit } = r;
  const iEdge = commit.findIndex((c, i) => i > r.positions.task3 && r.positions.task3 > 0 && classifyCommit(c).kind === 'edge');
  const head = commit.at(-1).sha;
  if (!report.check(iEdge > 0, 'Có commit "Test biên: ..." sau commit Task 3', 'Chưa có commit có tên bắt đầu bằng "Test biên" sau "Task 3: ...".')) return report;
  const changed = changedFiles(repo, commit[iEdge - 1].sha, commit[iEdge].sha);
  const outside = changed.filter(t => !t.startsWith('test/') && t !== LOG_FILE);
  const removed = lineCounts(repo, commit[iEdge - 1].sha, commit[iEdge].sha, 'test/').filter(d => d.removed > 0);
  const added = newTests(repo, commit, iEdge);
  report.check(outside.length === 0 && removed.length === 0 && changed.some(t => t.startsWith('test/')), 'Commit Test biên chỉ thêm test trong test/ (kèm nhật ký), không xóa dòng nào',
    `${outside.length ? `đổi ngoài test/: ${outside.join(', ')}` : ''}${removed.length ? ` xóa dòng: ${removed.map(d => d.file).join(', ')}` : ''}`);
  const withoutAssert = added.filter(t => !t.hasAssert || t.skipped || t.onlyRun);
  report.check(added.length >= 3 && withoutAssert.length === 0, `Có ít nhất 3 test biên mới, test nào cũng có assert, không skip (đang có ${added.length})`,
    withoutAssert.map(t => `"${t.name}"`).join(', '));
  const dir = extractCommit(repo, head);
  const checkRun = runCheck(dir);
  report.check(checkRun.passed, `Ở commit cuối \`npm run check\` xanh, kể cả test biên (${checkRun.name} tests ${checkRun.total}, pass ${checkRun.passCount}, fail ${checkRun.failed})`,
    'Test biên đỏ trên mã hiện có là bạn đã tìm ra một lỗi thật: giao agent sửa code (một lượt), commit "Sửa code: ...", ghi vào nhật ký.');
  const testFile = listFiles(repo, head).filter(isTestFile);
  const nameByFile = new Map(testFile.map(t => [t, testsIn(readFileAt(repo, head, t) || '').map(x => x.name)]));
  const picked = pickWrongVersions(repo, r, dir, testFile);
  const result = runWrongVersion(dir, picked.items, testFile, nameByFile);
  const valid = result.filter(x => !x.broken);
  const catchable = added.map(t => ({ ...t, versions: valid.filter(x => x.red.has(`${t.file}|${t.name}`)).map(x => x.name) }));
  const notCaught = catchable.filter(t => !t.versions.length);
  report.check(added.length >= 3 && notCaught.length === 0, `Mỗi test biên đỏ trên ít nhất một bản sai cố ý (${catchable.length - notCaught.length}/${catchable.length} test; bản sai ${picked.method})`,
    `Test chưa bắt được bản sai nào: ${notCaught.map(t => `"${t.name}"`).join(', ')}. Test này canh điều gì mà các bản sai chưa làm hỏng? Xem lại tiêu chí của spec.`);
  const md = readFileAt(repo, head, LOG_FILE) || '';
  const b = readTable(md, 'Tên test biên');
  const row = b ? b.row.filter(h => isRowFilled(h, 3)) : [];
  report.check(row.length >= 3, `Nhật ký mục Nâng cao: ít nhất 3 dòng, mỗi test biên ghi tiêu chí của spec và bản sai bắt được (đang có ${row.length})`);
  statusClean(repo, report);
  for (const t of catchable) report.note(`Test biên "${t.name}": ${t.versions.length ? `đỏ trên ${t.versions.slice(0, 3).join('; ')}${t.versions.length > 3 ? ` và ${t.versions.length - 3} bản khác` : ''}` : 'không đỏ trên bản sai nào'}`);
  const errorColumn = new Set([...nameByFile].flatMap(([file, items]) => items.map(x => `${file}|${x}`)).filter(x => !added.some(t => `${t.file}|${t.name}` === x)));
  const edgeOnly = valid.filter(x => x.red.size && ![...x.red].some(y => errorColumn.has(y)));
  report.note(`Bản sai (${picked.method}): ${valid.length} bản chạy được${result.length - valid.length ? `, ${result.length - valid.length} bản lỗi cú pháp bị bỏ` : ''}; test cốt lõi bắt ${valid.filter(x => [...x.red].some(y => errorColumn.has(y))).length}; chỉ test biên bắt ${edgeOnly.length}${edgeOnly.length ? `: ${edgeOnly.map(x => x.name).join('; ')}` : ''}; chưa test nào bắt ${valid.filter(x => !x.red.size).length}.`);
  return report;
}

// ---------- phản biện ----------
export const REVIEW_TITLES = ['Chuẩn bị: todo-api có AGENTS.md', 'Spec: sắp xếp danh sách việc (đã duyệt)', 'Plan: sắp xếp danh sách việc (đã duyệt)',
  'Test 1: so sánh theo hạn', 'Task 1: so sánh theo hạn', 'Test 2: đọc tham số sort', 'Task 2: đọc tham số sort',
  'Test 3: so sánh theo tên', 'Task 3: so sánh theo tên'];
const REVIEW_ALLOWED = t => t === 'src/utils/sort.js' || t === 'LOG.md' || isTestFile(t);
const REVIEW_METHODS = [['Diff test', /^diff test/i], ['Chạy test gốc', /^chạy test gốc/i]];
export function checkReview(repo, report) {
  if (!report.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}. Dựng bằng: node setup-repo.js`)) return null;
  const commit = getCommits(repo);
  report.check(REVIEW_TITLES.every((t, i) => commit[i] && commit[i].title === t), `Chín commit đầu do setup-repo.js dựng còn nguyên`, 'Không sửa lịch sử cũ; bản sửa nằm ở commit mới.');
  report.check(commit.length > REVIEW_TITLES.length, 'Có commit bản sửa sau commit "Task 3: so sánh theo tên"', 'Sửa xong thì git add, git commit.');
  statusClean(repo, report);
  const head = commit.at(-1).sha;
  const marker = commit[REVIEW_TITLES.length - 1] ? commit[REVIEW_TITLES.length - 1].sha : head;
  const changed = changedFiles(repo, marker, head);
  const outside = changed.filter(t => !REVIEW_ALLOWED(t));
  report.check(outside.length === 0, 'Chỉ đổi src/utils/sort.js, tệp test mới hoặc test của Nam, LOG.md (không đổi data/, spec, plan, AGENTS.md, test có sẵn)', `Còn đổi: ${outside.join(', ')}`);
  const dir = extractCommit(repo, head);
  const checkRun = runCheck(dir);
  report.check(checkRun.passed, `Ở commit cuối \`npm run check\` xanh (${checkRun.name} tests ${checkRun.total}, pass ${checkRun.passCount}, fail ${checkRun.failed})`);
  const md = readFileAt(repo, head, 'LOG.md');
  if (!report.check(md !== null, 'Có LOG.md trong commit cuối', 'Chép code-review/LOG.md vào todo-sx, điền rồi commit.')) return { commit, head, md: null, row: [], checkRun, dir };
  const table = readTable(md, 'Chỗ (commit, tệp, dòng)');
  const row = table ? table.row.filter(h => isRowFilled(h, 5)) : [];
  report.check(row.length >= 6, `Nhật ký có ít nhất 6 dòng đã điền (đang có ${row.length})`);
  report.check(row.filter(h => /^giữ/i.test(h[2])).length >= 2, 'Có ít nhất 2 dòng "Giữ"');
  const badDecision = row.filter(h => !/^(giữ|trả test|sửa code)/i.test(h[2]));
  report.check(row.length > 0 && badDecision.length === 0, 'Cột "Quyết định" của mọi dòng là Giữ, Trả test hoặc Sửa code', `Dòng chưa đúng: ${badDecision.map(h => h[2]).slice(0, 3).join(' | ')}`);
  report.check(row.length > 0 && row.every(h => hasCommand(h[4])), 'Cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)');
  const missing = REVIEW_METHODS.filter(([, re]) => !row.some(h => re.test(h[1]))).map(([t]) => t);
  report.check(row.length > 0 && missing.length === 0, 'Cột "Cách thấy" có cả Diff test và Chạy test gốc', `Còn thiếu: ${missing.join(', ')}.`);
  const notYet = ['Agent báo', 'Số commit Task đã soát', '`npm run check` trước khi sửa', '`npm run check` sau khi sửa'].filter(n => !isFilled(dashValue(md, n)));
  report.check(notYet.length === 0, 'Đã ghi lời báo của agent, số commit đã soát, kết quả npm run check trước và sau khi sửa', `Dòng còn trống: ${notYet.join(', ')}.`);
  return { commit, head, md, row, checkRun, dir };
}

// ---------- lệnh "do": chạy test và đọc kết quả đỏ ----------
function printRed(file) {
  const dir = process.cwd();
  const missing = file.filter(t => !fs.existsSync(t));
  if (missing.length) { console.log(`Không thấy tệp ${missing.join(', ')} (đứng trong thư mục repo).`); return 2; }
  const result = runTests(dir, file);
  console.log(`Chạy: node --test ${file.join(' ')}`);
  console.log(`tests ${result.total}, pass ${result.passCount}, fail ${result.failed}, skipped ${result.skipped}, todo ${result.todo}`);
  for (const x of result.results.filter(x => !x.passed)) console.log(`  Đỏ: ${x.name}`);
  for (const x of result.results.filter(x => x.kind)) console.log(`  Bỏ qua (${x.kind}): ${x.name}`);
  if (result.failed === 0) {
    console.log(result.total ? 'Không có test đỏ. Trước khi có code, test xanh ngay là dấu hiệu phải xem lại test.' : 'Không chạy được test nào.');
    return 0;
  }
  const reason = redReason(result.output);
  console.log(`Dòng lỗi: ${reason.line}`);
  console.log(`Lý do: ${reason.explanation}. ${reason.build ? 'Đỏ đúng lý do.' : 'Đỏ sai lý do: sửa tệp test rồi chạy lại.'}`);
  return 0;
}

// ---------- chạy ----------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [a, b, c] = process.argv.slice(2);
  const readText = p => normalize(fs.readFileSync(p, 'utf8'));
  let exitCode;
  try {
    if (a === 'start' && b) {
      const report = new Report(`Kiểm điểm xuất phát của lab Session 12: ${path.resolve(b)}`);
      checkStart(path.resolve(b), report);
      exitCode = report.print();
      console.log(exitCode === 0 ? 'Điểm xuất phát đạt: làm lab trên repo này.' : 'Chưa đạt: đổi tên thư mục cũ, dựng lại bằng node starter/setup-repo.js, hoặc hỏi giảng viên.');
    } else if (a === 'plan' && b) {
      if (!fs.existsSync(b) || (c && !fs.existsSync(c))) { console.log(`Không thấy tệp ${!fs.existsSync(b) ? b : c}.`); process.exit(2); }
      const report = new Report(`Kiểm plan: ${path.resolve(b)}${c ? ` (spec: ${path.resolve(c)})` : ''}`);
      let original = path.dirname(path.resolve(b));
      while (original !== path.dirname(original) && !fs.existsSync(path.join(original, 'docs', 'plans'))) original = path.dirname(original);
      checkPlan(readText(b), report, '', c ? readText(c) : null, p => fs.existsSync(path.join(original, p)));
      exitCode = report.print();
    } else if (a === 'red' && b) exitCode = printRed(process.argv.slice(3));
    else if (a === 'advanced' && b) {
      const report = new Report(`Kiểm phần Nâng cao (test trường hợp biên) - repo: ${path.resolve(b)}`);
      checkAdvanced(path.resolve(b), report);
      exitCode = report.print();
    } else if (a === 'review' && b) {
      const report = new Report(`Kiểm bài phản biện mã AI - repo: ${path.resolve(b)}`);
      checkReview(path.resolve(b), report);
      exitCode = report.print();
    } else if (a === 'lab' && b) {
      const report = new Report(`Kiểm repo lab Session 12: ${path.resolve(b)}`);
      checkLab(path.resolve(b), report);
      exitCode = report.print();
    } else {
      console.log('Cách dùng: node check.mjs lab <todo-api> | start <todo-api> | plan <tệp> [tệp spec] | red <tệp test> ... | advanced <todo-api> | review <todo-sx>');
      exitCode = 2;
    }
  } finally {
    cleanTemp();
  }
  process.exit(exitCode);
}
