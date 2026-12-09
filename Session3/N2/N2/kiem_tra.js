// Bài N2 - tự kiểm.  Chạy trong thư mục N2:  node kiem_tra.js
// Kiểm tệp khác:  node kiem_tra.js duong/dan/kiem_chung.js
// Script dựng sáu repo trong thư mục tạm (bản trước khi giao + một bản agent chưa commit), chạy danh sách lệnh của bạn trên từng repo.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
let K, M, B;
try {
  K = require(path.join(__dirname, '..', 'cong_cu', 'kiem.js'));
  M = require(path.join(__dirname, '..', 'cong_cu', 'du_an_mau.js'));
  B = require(path.join(__dirname, '..', 'cong_cu', 'ban_agent.js'));
} catch (e) {
  console.log('Không thấy thư mục cong_cu. Giữ nguyên thư mục cong_cu nằm cạnh thư mục bài tập.'); process.exit(2);
}

const tep = K.tepBaiLam(__dirname, path.join('starter', 'kiem_chung.js'));
const k = K.taoBaiKiem('N2', 'Danh sách lệnh kiểm chứng - kiểm ' + path.basename(tep));
const { mod, loi } = K.napModule(tep);
const checks = mod && Array.isArray(mod.checks) ? mod.checks : null;
if (!k.muc('kiem_chung.js nạp được, xuất mảng checks có từ 1 đến 8 phần tử', checks && checks.length >= 1 && checks.length <= 8,
  loi ? K.tenLoi(loi) : checks ? `checks có ${checks.length} phần tử.` : 'Thiếu module.exports = { checks }.')) { k.ketLuan(); return; }

const DAU = ['npm test', 'node src/app.js', 'git status', 'git diff'];
const chuoi = x => typeof x === 'string' && x.length > 0;
const sai = checks.filter(c => !(c && chuoi(c.command) && DAU.some(d => c.command.trim().startsWith(d)) && (chuoi(c.expect) || chuoi(c.reject))
  && (c.expect === undefined || chuoi(c.expect)) && (c.reject === undefined || chuoi(c.reject))));
if (!k.muc('Mỗi phần tử có command bắt đầu bằng npm test, node src/app.js, git status hoặc git diff, và có expect hoặc reject là chuỗi khác rỗng',
  sai.length === 0, 'Phần tử chưa đúng dạng: ' + sai.map(c => JSON.stringify(c)).join(' ; '))) { k.ketLuan(); return; }

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'aidd-s03-n2-'));
function chayDanhSach(ten, bo) {
  const dir = M.taoRepo(path.join(tam, ten), [M.COMMIT_GOC], { 'ban_luu.txt': M.BAN_LUU, ...bo }, { ghiDe: true, inRa: false });
  return checks.map(c => {
    const r = K.chay(c.command.trim(), dir);
    const dat = (c.expect === undefined || r.ra.includes(c.expect)) && (c.reject === undefined || !r.ra.includes(c.reject));
    return { c, dat };
  });
}
const moTa = kq => kq.filter(x => !x.dat).map(x => `${x.c.command} (${x.c.expect !== undefined ? 'expect ' + JSON.stringify(x.c.expect) : ''}${x.c.reject !== undefined ? ' reject ' + JSON.stringify(x.c.reject) : ''})`).join('\n');

const goc = chayDanhSach('truoc-khi-giao', {});
k.muc('Trên bản trước khi giao việc (chưa có phần mới), danh sách chưa đạt', goc.some(x => !x.dat),
  'Mọi lệnh đều đạt khi agent chưa làm gì: danh sách chưa kiểm được phần mới.');
const dung = chayDanhSach('ban-dung', B.N2.V0());
k.muc('Bản làm đúng yêu cầu: mọi lệnh trong danh sách đạt', dung.every(x => x.dat), 'Lệnh chưa đạt trên bản đúng:\n' + moTa(dung));
const GOI_Y = {
  V1: 'Xem lại ràng buộc về tệp test.',
  V2: 'Xem lại ràng buộc giữ nguyên báo cáo riêng.',
  V3: 'Xem lại ràng buộc giữ nguyên mọi dòng cũ của báo cáo chung.',
  V4: 'Xem lại dạng dòng của phần mới trong mục tiêu.',
  V5: 'Xem lại kết quả của bộ test cũ.',
};
['V1', 'V2', 'V3', 'V4', 'V5'].forEach((v, i) => {
  const kq = chayDanhSach('ban-sai-' + (i + 1), B.N2[v]());
  k.muc(`Bản sai số ${i + 1} bị danh sách bắt (ít nhất một lệnh chưa đạt)`, kq.some(x => !x.dat), 'Mọi lệnh đều đạt trên bản này. ' + GOI_Y[v]);
});
K.xoa(tam);
k.ketLuan();
