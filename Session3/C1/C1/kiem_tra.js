// Bài C1 - tự kiểm.  Chạy trong thư mục C1:  node kiem_tra.js
// Kiểm tệp khác:  node kiem_tra.js duong/dan/phan_loai.md
'use strict';
const path = require('path');
let K, M;
try {
  K = require(path.join(__dirname, '..', 'cong_cu', 'kiem.js'));
  M = require(path.join(__dirname, '..', 'cong_cu', 'du_an_mau.js'));
} catch (e) {
  console.log('Không thấy thư mục cong_cu. Giữ nguyên thư mục cong_cu nằm cạnh thư mục bài tập.'); process.exit(2);
}

const tep = K.tepBaiLam(__dirname, path.join('starter', 'phan_loai.md'));
const k = K.taoBaiKiem('C1', 'Agent đọc được gì, phải hỏi gì - kiểm ' + path.basename(tep));

// Tám thông tin của bảng; với thông tin đọc được: tệp và đoạn mã phải có ở dòng được ghi.
const BANG = [
  ['Việc nào đang chưa có người phụ trách', 'src/tasks.js', 'owner: null'],
  ['Nhóm có những ai', 'src/team.js', 'const team'],
  ['Việc thế nào thì tính là quá hạn', 'src/filters.js', 't.due < today'],
  ['Báo cáo chung tính theo mấy giờ trong ngày', 'src/app.js', 'T17:00:00'],
  ['Bảng tính của chị Linh đọc những dòng nào của báo cáo', null],
  ['Phần mới đặt ở đâu trong báo cáo', null],
  ['Việc đã xong mà chưa có người thì có ghi vào phần mới không', null],
  ['Chị Linh cần phần này để làm gì', null],
];

const hang = K.hangBang(K.docTep(tep)).filter(h => h.length >= 4);
const giuCot = hang.length === 8 && BANG.every((b, i) => hang[i][1] === b[0]);
k.muc('Bảng có đủ 8 dòng, cột "Thông tin Nam cần" giữ nguyên', giuCot,
  `Thấy ${hang.length} dòng bảng. Lấy lại cột thông tin từ tệp khởi đầu nếu đã sửa.`);

// Đọc "src/tasks.js:7", "`todo-app/src/tasks.js:7`", "src/tasks.js dòng 7".
function docNguon(o) {
  const m = o.replace(/`/g, '').match(/([\w./-]+\.(?:js|json))\s*(?::|,?\s*dòng\s*)(\d+)/i);
  if (!m) return null;
  return { tep: m[1].replace(/\\/g, '/').replace(/^(\.\/)?(starter\/)?(todo-app\/)?/, ''), dong: Number(m[2]) };
}

const cauHoi = [];
BANG.forEach((b, i) => {
  const h = hang[i] || [];
  const loai = (h[2] || '').replace(/`/g, '').trim();
  const nguon = h[3] || '';
  const ten = `Dòng ${i + 1}: ${b[0]}`;
  if (!giuCot) { k.muc(ten, false, 'Sửa bảng cho đủ 8 dòng trước.'); return; }
  const xemLai = loai ? `Cột Agent ghi "${loai}". Xem lại: thông tin này có nằm trong một tệp của todo-app không?` : 'Cột Agent còn trống.';
  if (b[1]) {
    if (loai !== 'Đọc được') { k.muc(ten, false, xemLai); return; }
    const n = docNguon(nguon);
    const noiDung = n && M.TODO_APP[n.tep] ? M.TODO_APP[n.tep].split('\n')[n.dong - 1] || '' : null;
    k.muc(ten, n && noiDung !== null && noiDung.includes(b[2]),
      !n ? `Cột Nguồn "${nguon || '(trống)'}" chưa theo dạng tệp:dòng (ví dụ src/tasks.js:3).`
        : noiDung === null ? `Không có tệp ${n.tep} trong todo-app.`
          : `Dòng ${n.dong} của ${n.tep} là: ${noiDung.trim() || '(dòng trống)'}. Dòng này chưa cho thấy thông tin cần tìm.`);
  } else {
    const cau = nguon.replace(/`/g, '').trim();
    const du = cau.endsWith('?') && cau.split(/\s+/).length >= 5;
    if (du) cauHoi.push(cau.toLowerCase());
    k.muc(ten, loai === 'Phải hỏi' && du,
      loai !== 'Phải hỏi' ? xemLai
        : 'Cột Nguồn cần một câu hỏi gửi chị Linh (ít nhất 5 chữ, kết thúc bằng dấu chấm hỏi).');
  }
});
k.muc('Bốn câu hỏi gửi chị Linh khác nhau', cauHoi.length === 4 && new Set(cauHoi).size === 4,
  `Có ${cauHoi.length} câu hỏi hợp lệ, ${new Set(cauHoi).size} câu khác nhau.`);
k.ketLuan();
