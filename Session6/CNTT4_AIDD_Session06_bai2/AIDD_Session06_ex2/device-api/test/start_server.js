// Dùng chung cho các tệp test: chép dữ liệu ra thư mục tạm, mở API ở cổng trống.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

async function startServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'device-api-'));
  const data = path.join(dir, 'devices.json');
  fs.copyFileSync(path.join(__dirname, '..', 'data', 'devices.json'), data);
  process.env.DEVICE_DATA = data;
  const { createServer } = require('../src/server');
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  return {
    base: `http://localhost:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

module.exports = { startServer };
