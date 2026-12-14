const { readDevices, writeDevices } = require('../store/device_store');
const { reply, replyError, readBody } = require('../lib/reply');
const { normalizeCode, compareCode, sameName } = require('../lib/text');

// GET /devices: mọi thiết bị, xếp theo mã; ?borrower=nam để lọc theo người đang mượn.
function onListDevices(req, res, params, url) {
  const borrower = url.searchParams.get('borrower');
  const devices = readDevices()
    .filter((d) => !borrower || (d.borrower && sameName(d.borrower, borrower)))
    .sort((a, b) => compareCode(a.code, b.code));
  reply(res, 200, devices);
}

// GET /devices/:code (mã gõ thường hay hoa đều được).
function onGetDevice(req, res, params) {
  const code = normalizeCode(params.code);
  const device = readDevices().find((d) => d.code === code);
  if (!device) return replyError(res, 404, 'DEVICE_NOT_FOUND', `Không có thiết bị ${code}`);
  reply(res, 200, device);
}

// POST /devices/:code/borrow với thân { "borrower": "Nam" }.
async function onBorrowDevice(req, res, params) {
  let body;
  try {
    body = await readBody(req);
  } catch {
    return replyError(res, 400, 'BAD_JSON', 'Thân yêu cầu không phải JSON');
  }
  const borrower = typeof body.borrower === 'string' ? body.borrower.trim() : '';
  if (borrower === '') return replyError(res, 400, 'BORROWER_REQUIRED', 'Thiếu tên người mượn');
  const code = normalizeCode(params.code);
  const devices = readDevices();
  const device = devices.find((d) => d.code === code);
  if (!device) return replyError(res, 404, 'DEVICE_NOT_FOUND', `Không có thiết bị ${code}`);
  if (device.borrower) return replyError(res, 409, 'DEVICE_BUSY', `${code} đang do ${device.borrower} mượn`);
  device.borrower = borrower;
  writeDevices(devices);
  reply(res, 200, device);
}

// POST /devices/:code/return
function onReturnDevice(req, res, params) {
  const code = normalizeCode(params.code);
  const devices = readDevices();
  const device = devices.find((d) => d.code === code);
  if (!device) return replyError(res, 404, 'DEVICE_NOT_FOUND', `Không có thiết bị ${code}`);
  device.borrower = null;
  writeDevices(devices);
  reply(res, 200, device);
}

module.exports = { onListDevices, onGetDevice, onBorrowDevice, onReturnDevice };
