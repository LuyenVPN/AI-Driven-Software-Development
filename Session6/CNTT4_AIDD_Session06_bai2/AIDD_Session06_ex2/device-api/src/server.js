const http = require('node:http');
const { replyError } = require('./lib/reply');
const devices = require('./routes/devices');
const checkList = require('./routes/checkList');

// Bảng route: đường dẫn cố định đặt trước đường dẫn có :code.
const routes = [
  { method: 'GET', path: '/devices', handler: devices.onListDevices },
  { method: 'GET', path: '/devices/checkList', handler: checkList.getCheckList },
  { method: 'GET', path: '/devices/:code', handler: devices.onGetDevice },
  { method: 'POST', path: '/devices/:code/borrow', handler: devices.onBorrowDevice },
  { method: 'POST', path: '/devices/:code/return', handler: devices.onReturnDevice },
];

function matchRoute(method, pathname) {
  const parts = pathname.split('/').filter(Boolean);
  for (const route of routes) {
    const pattern = route.path.split('/').filter(Boolean);
    if (route.method !== method || pattern.length !== parts.length) continue;
    const params = {};
    const ok = pattern.every((p, i) => {
      if (p.startsWith(':')) {
        params[p.slice(1)] = decodeURIComponent(parts[i]);
        return true;
      }
      return p === parts[i];
    });
    if (ok) return { route, params };
  }
  return null;
}

function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const found = matchRoute(req.method, url.pathname);
    if (!found) return replyError(res, 404, 'NOT_FOUND', `Không có ${req.method} ${url.pathname}`);
    try {
      await found.route.handler(req, res, found.params, url);
    } catch (err) {
      replyError(res, 500, 'SERVER_ERROR', 'Lỗi máy chủ');
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, () => console.log(`API thiết bị chạy ở http://localhost:${port}`));
}

module.exports = { createServer, routes };
