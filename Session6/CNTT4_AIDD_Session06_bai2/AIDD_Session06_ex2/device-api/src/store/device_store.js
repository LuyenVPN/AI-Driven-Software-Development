const fs = require('node:fs');
const path = require('node:path');

// Tệp dữ liệu; biến môi trường DEVICE_DATA (dùng khi test) trỏ sang bản sao.
function dataFile() {
  return process.env.DEVICE_DATA || path.join(__dirname, '..', '..', 'data', 'devices.json');
}

function readDevices() {
  return JSON.parse(fs.readFileSync(dataFile(), 'utf8'));
}

function writeDevices(devices) {
  fs.writeFileSync(dataFile(), JSON.stringify(devices, null, 2) + '\n');
}

module.exports = { readDevices, writeDevices };
