// Kiểm tra cấu trúc của khung yêu cầu bốn phần.
// Dùng:  node kiem_khung.js <tệp.md> <số gạch tối thiểu> <số gạch tối đa> [khung thứ mấy trong tệp, mặc định 1]
// Ví dụ: node kiem_khung.js YEU_CAU.md 4 6
// Công cụ chỉ kiểm HÌNH THỨC (đủ nhãn, đủ gạch, có lệnh trong tiêu chí). Nội dung đúng hay sai vẫn do bạn và giảng viên đánh giá.
const fs = require('node:fs');

const [tep, tt, td, thuTu] = process.argv.slice(2);
if (!tep) {
  console.log('Cách dùng: node kiem_khung.js <tệp.md> <số gạch tối thiểu> <số gạch tối đa>');
  process.exit(2);
}
const toiThieu = Number(tt || 3);
const toiDa = Number(td || 7);
if (!fs.existsSync(tep)) { console.log(`Không thấy tệp ${tep}. Chạy lệnh trong đúng thư mục chứa tệp.`); process.exit(2); }

const noiDung = fs.readFileSync(tep, 'utf8').replace(/\r\n/g, '\n');
const khoi = [...noiDung.matchAll(/```text\n([\s\S]*?)```/g)].map(m => m[1]).filter(k => /Mục tiêu:/.test(k))[Number(thuTu || 1) - 1];
const ketQua = [];
function ghi(dat, viec) { ketQua.push([dat, viec]); }

if (!khoi) {
  console.log('HỎNG Không thấy khối ```text có chứa "Mục tiêu:". Viết khung bên trong khối text của tệp.');
  process.exit(1);
}

const nhan = ['Mục tiêu:', 'Bối cảnh:', 'Ràng buộc:', 'Tiêu chí hoàn thành:'];
const dong = khoi.split('\n');
const viTri = nhan.map(n => dong.findIndex(d => d.startsWith(n)));
nhan.forEach((n, i) => ghi(viTri[i] >= 0, `Có nhãn "${n}" ở đầu dòng`));
const dungThuTu = viTri.every(v => v >= 0) && viTri.every((v, i) => i === 0 || v > viTri[i - 1]);
ghi(dungThuTu, 'Bốn nhãn theo đúng thứ tự');

function phan(i) {
  if (viTri[i] < 0) return '';
  const het = viTri.slice(i + 1).filter(v => v > viTri[i]).sort((a, b) => a - b)[0] ?? dong.length;
  return [dong[viTri[i]].slice(nhan[i].length), ...dong.slice(viTri[i] + 1, het)].join('\n').trim();
}
nhan.slice(0, 3).forEach((n, i) => {
  const t = phan(i);
  ghi(t.length >= 15 && !/^\.\.\.$/.test(t), `${n.replace(':', '')} đã được điền (không còn "...")`);
});

const tc = phan(3);
const gach = tc.split('\n').filter(d => /^\s*-\s+\S/.test(d)).map(d => d.replace(/^\s*-\s+/, '').trim());
ghi(gach.length >= toiThieu && gach.length <= toiDa, `Tiêu chí hoàn thành có ${toiThieu} đến ${toiDa} gạch (đang có ${gach.length})`);
const chuaDien = gach.filter(g => g === '...');
ghi(gach.length > 0 && chuaDien.length === 0, 'Không còn gạch "..." chưa điền');
const khongLenh = gach.filter(g => !/`[^`]*node todo\.js[^`]*`/.test(g));
ghi(gach.length > 0 && khongLenh.length === 0, 'Mỗi gạch tiêu chí có một lệnh dạng `node todo.js ...` trong dấu backtick');
const mo = gach.filter(g => /^(chạy được|không lỗi|gọn|tốt|ổn|đúng)\.?$/i.test(g) || g.length < 25);
ghi(gach.length > 0 && mo.length === 0, 'Không có gạch quá chung chung hoặc quá ngắn (dưới 25 ký tự)');

let hong = 0;
for (const [dat, viec] of ketQua) {
  console.log(`${dat ? 'ĐẠT ' : 'HỎNG'} ${viec}`);
  if (!dat) hong += 1;
}
if (khongLenh.length) console.log('\nGạch chưa có lệnh:\n' + khongLenh.map(g => `  - ${g}`).join('\n'));
if (mo.length) console.log('\nGạch quá chung chung:\n' + mo.map(g => `  - ${g}`).join('\n'));
console.log(hong === 0 ? '\nHình thức khung ổn. Nhớ tự kiểm phần nội dung theo danh sách cuối đề.' : `\nCòn ${hong} mục cần sửa.`);
process.exit(hong === 0 ? 0 : 1);
