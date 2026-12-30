// Tự kiểm hình thức Bài 2 (điểm dừng sau khi agent báo xong). Chỉ kiểm hình thức; đúng sai do giảng viên chấm.
//   node check-ex2.mjs            kiểm ex2.md trong thư mục chứa tệp này
//   node check-ex2.mjs <tệp.md>   kiểm một tệp khác
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(process.argv[2] || path.join(HERE, 'ex2.md'));
const DECISIONS = ['Commit', 'Trả test', 'Bỏ tệp ngoài Files', 'Không commit, giao lại'];
const CHOICES = ['Cho phép lần này', 'Không'];
const nfc = s => (s || '').replace(/\r\n/g, '\n').normalize('NFC');
const isFilled = s => s !== undefined && s.replace(/\.\.\./g, '').replace(/`/g, '').trim() !== '';
const clean = s => (s || '').replace(/`/g, '').trim();

function cells(line) {
  const out = [];
  let cur = '';
  let code = false;
  for (const c of line.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (c === '`') code = !code;
    if (c === '|' && !code) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  out.push(cur.trim());
  return out;
}
function table(md, firstHeader) {
  const lines = md.split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].trim().startsWith('|') || cells(lines[i])[0] !== firstHeader) continue;
    const rows = [];
    for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) rows.push(cells(lines[j]));
    return rows;
  }
  return [];
}

let failed = 0;
const line = (ok, text, hint) => {
  console.log(`  ${ok ? 'Đạt     ' : 'Chưa đạt'}  ${text}`);
  if (!ok) { failed += 1; if (hint) console.log(`            ${hint}`); }
};
console.log(`Tự kiểm hình thức Bài 2 - ${file}`);
if (!fs.existsSync(file)) { console.log(`Không thấy ${file}.`); process.exit(2); }
const md = nfc(fs.readFileSync(file, 'utf8'));

const a = table(md, 'Tình huống').filter(r => /^[1-4]$/.test(clean(r[0])));
const aEmpty = a.filter(r => r.length < 4 || !r.slice(1, 4).every(isFilled));
line(a.length === 4 && aEmpty.length === 0, 'Phần A: đủ 4 dòng, mỗi dòng điền đủ quyết định, dòng bằng chứng, lệnh tiếp theo',
  a.length !== 4 ? `Đọc được ${a.length}/4 dòng.` : `Dòng còn trống: ${aEmpty.map(r => r[0]).join(', ')}`);
const aBad = a.filter(r => !DECISIONS.includes(clean(r[1])));
line(a.length === 4 && aBad.length === 0, 'Phần A: cột "Quyết định" là một trong bốn cụm', `Chưa đúng ở tình huống ${aBad.map(r => r[0]).join(', ')}. Chỉ dùng: ${DECISIONS.join(' / ')}`);
const aNoQuote = a.filter(r => !/`[^`]+`/.test(r[2] || ''));
line(a.length === 4 && aNoQuote.length === 0, 'Phần A: dòng bằng chứng đặt trong dấu ` (chép từ đầu ra)', `Tình huống chưa có: ${aNoQuote.map(r => r[0]).join(', ')}`);
const situationsDir = path.join(path.dirname(file), 'situations');
if (fs.existsSync(situationsDir)) {
  const notFound = a.filter(r => {
    const quote = ((/`([^`]+)`/.exec(r[2] || '')) || [])[1];
    const p = path.join(situationsDir, `situation-${clean(r[0])}.txt`);
    if (!quote || !fs.existsSync(p)) return true;
    const body = nfc(fs.readFileSync(p, 'utf8'));
    const report = (/^ {2}"(.*)"$/m.exec(body) || [])[1] || '';
    return !body.includes(quote.trim()) || report.includes(quote.trim());
  });
  line(a.length === 4 && notFound.length === 0, 'Phần A: dòng bằng chứng có thật trong tệp tình huống đó và không lấy từ lời báo của agent',
    `Không thấy trong đầu ra lệnh ở tình huống ${notFound.map(r => r[0]).join(', ')}. Chép nguyên văn một dòng đầu ra (ví dụ một dòng của git diff).`);
}

const b = table(md, 'Agent xin').filter(r => isFilled(r[0]));
const bEmpty = b.filter(r => !CHOICES.includes(clean(r[1])));
line(b.length === 6 && bEmpty.length === 0, 'Phần B: đủ 6 dòng, cột "Chọn" là Cho phép lần này hoặc Không',
  b.length !== 6 ? `Đọc được ${b.length}/6 dòng.` : `Dòng chưa đúng: ${bEmpty.map(r => r[0]).join(', ')}`);
const bNoText = b.filter(r => clean(r[1]) === 'Không' && !isFilled(r[2]));
line(b.length === 6 && bNoText.length === 0, 'Phần B: dòng chọn Không có câu gõ kèm', `Còn thiếu câu ở: ${bNoText.map(r => r[0]).join(', ')}`);
const c = (/không chọn nó\?(.*)$/m.exec(md) || [])[1] || '';
line(isFilled(c), 'Phần C: đã trả lời (cùng dòng với câu hỏi)');

console.log(failed === 0 ? 'Kết quả: mọi mục đạt (hình thức).' : `Kết quả: còn ${failed} mục chưa đạt.`);
process.exit(failed === 0 ? 0 : 1);
