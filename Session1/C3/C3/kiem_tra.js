// Bài C3 - tự kiểm.  Chạy trong thư mục C3:  node kiem_tra.js
// Kiểm tệp khác:  node kiem_tra.js duong/dan/script.js
'use strict';
const path = require('path');
let K;
try { K = require(path.join(__dirname, '..', 'cong_cu', 'kiem.js')); } catch (e) {
  console.log('Không thấy cong_cu/kiem.js. Giữ nguyên thư mục cong_cu nằm cạnh thư mục bài tập.'); process.exit(2);
}

const tep = K.tepBaiLam(__dirname, path.join('starter', 'script.js'));
const nguon = K.docTep(tep);
const k = K.taoBaiKiem('C3', 'Bảng trường hợp cho bộ lọc sắp đến hạn - kiểm ' + path.relative(process.cwd(), tep));
K.kiemMaNen(k, nguon);
const { mod, loi } = K.napModule(tep);
if (!k.muc('Tệp chạy được và xuất bảng cases', mod && Array.isArray(mod.cases),
  loi ? K.tenLoi(loi) : 'module.exports chưa có cases (mảng).')) { k.ketLuan(); return; }

const tasks = require(path.join(__dirname, '..', 'cong_cu', 'du_lieu.js')).tasks;
const ngay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const homNay = now => ngay(now);
const ngayMai = now => ngay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

// Bản đúng theo định nghĩa, dùng để đối chiếu cột mong đợi.
const dung = (ds, now) => ds.filter(t => !t.done && t.due >= homNay(now) && t.due <= ngayMai(now));
// Các bản sai điển hình mà bảng tốt phải bắt được.
const banSai = [
  ['bản quên điều kiện chưa xong', (ds, now) => ds.filter(t => t.due >= homNay(now) && t.due <= ngayMai(now)),
    'cần một hàng mà trong hai ngày đó có việc đã xong'],
  ['bản lấy ngày theo giờ UTC (chậm 7 tiếng so với giờ Việt Nam)', (ds, now) => {
    const utc = new Date(now.getTime() - 7 * 3600 * 1000);
    return ds.filter(t => !t.done && t.due >= homNay(utc) && t.due <= ngayMai(utc));
  }, 'cần một hàng vào lúc sáng sớm, trước 07:00'],
  ['bản tính ngày mai bằng cách cộng 1 vào số ngày', (ds, now) => {
    const mai = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate() + 1).padStart(2, '0')}`;
    return ds.filter(t => !t.done && t.due >= homNay(now) && t.due <= mai);
  }, 'cần một hàng vào ngày cuối tháng'],
  ['bản chỉ lấy việc hạn hôm nay', (ds, now) => ds.filter(t => !t.done && t.due === homNay(now)), ''],
  ['bản chỉ lấy việc hạn ngày mai', (ds, now) => ds.filter(t => !t.done && t.due === ngayMai(now)), ''],
];

const hang = mod.cases;
k.muc('Bảng có ít nhất 4 hàng', hang.length >= 4, `Bảng đang có ${hang.length} hàng.`);
const sai = [];
hang.forEach((h, i) => {
  const hopLe = Array.isArray(h) && h.length === 3 && typeof h[0] === 'string' && h[0].trim()
    && h[1] instanceof Date && !isNaN(h[1]) && typeof h[2] === 'string' && /^(T\d+(,T\d+)*)?$/.test(h[2]);
  if (!hopLe) sai.push(`hàng ${i + 1}`);
});
k.muc('Mỗi hàng đúng dạng [tên, new Date(...), \'T1,T2\']', sai.length === 0, 'Chưa đúng dạng: ' + sai.join(', '));
const ten = hang.map(h => Array.isArray(h) ? h[0] : '');
k.muc('Tên các hàng không trùng nhau', new Set(ten).size === ten.length, 'Có tên hàng bị trùng.');

const dungDinhNghia = [];
const lech = [];
hang.forEach((h, i) => {
  if (!Array.isArray(h) || !(h[1] instanceof Date) || isNaN(h[1])) return;
  const that = K.ids(dung(tasks, h[1]));
  if (that === h[2]) dungDinhNghia.push(h); else lech.push(`hàng ${i + 1} (${h[0]}) ghi '${h[2]}'`);
});
k.muc('Cột mong đợi của mọi hàng khớp định nghĩa của chị Linh', lech.length === 0 && dungDinhNghia.length === hang.length,
  'Xem lại: ' + lech.join('; ') + '. Đối chiếu hạn, trạng thái đã xong của từng việc với hai ngày của hàng đó.');
for (const [moTa, ham, goiY] of banSai) {
  const bat = dungDinhNghia.some(h => K.ids(ham(tasks, h[1])) !== h[2]);
  k.muc('Bảng bắt được ' + moTa, bat, 'Mọi hàng đúng của bảng đều cho cùng kết quả với bản sai này' + (goiY ? `; ${goiY}.` : '.'));
}
k.ketLuan();
