const { readDevices } = require('../store/device_store');
const { reply } = require('../lib/reply');

// Chuẩn hóa mã thiết bị: bỏ khoảng trắng, đổi sang chữ hoa.
function cleanCode(raw) {
  return raw.replace(/\s/g, '').toUpperCase();
}

// Thứ tự hai mã: so phần chữ trước, phần số sau.
function codeOrder(x, y) {
  const partsX = x.split('-');
  const partsY = y.split('-');
  if (partsX[0] !== partsY[0]) return partsX[0].localeCompare(partsY[0]);
  return parseInt(partsX[1], 10) - parseInt(partsY[1], 10);
}

// GET /devices/checkList?codes=lt-2,mc-1: trạng thái từng thiết bị trong danh sách, xếp theo mã.
function getCheckList(req, res, params, url) {
  const devices = readDevices();
  const codes = (url.searchParams.get('codes') || '').split(',').filter((c) => c.trim() !== '').map(cleanCode);
  const result = [...new Set(codes)].sort(codeOrder).map((code) => {
    const device = devices.find((d) => d.code === code);
    if (!device) return { code, status: 'unknown' };
    if (device.borrower) return { code, name: device.name, status: 'borrowed', borrower: device.borrower };
    return { code, name: device.name, status: 'free' };
  });
  reply(res, 200, result);
}

module.exports = { getCheckList };
