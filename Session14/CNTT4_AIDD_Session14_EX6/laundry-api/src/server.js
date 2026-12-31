// Máy chủ API của tiệm giặt ủi: node:http, không framework.
const http = require('node:http');
const { openDb } = require('./db');
const { sendError } = require('./utils/http');
const customer = require('./routes/customers');
const order = require('./routes/orders');
const report = require('./routes/report');

// [phương thức, đường dẫn, hàm xử lý]; nhóm trong ngoặc của đường dẫn đi vào params.
const ROUTES = [
  ['GET', /^\/customers\/(\d+)$/, customer.handleGetCustomer],
  ['POST', /^\/orders$/, order.handleCreateOrder],
  ['GET', /^\/orders\/(\d+)$/, order.handleGetOrder],
  ['POST', /^\/orders\/(\d+)\/return$/, order.handleReturnOrder],
  ['GET', /^\/reports\/revenue$/, report.handleRevenue],
];

function createApp({ db = openDb() } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const route = ROUTES.find(([m, re]) => m === req.method && re.test(url.pathname));
    if (!route) return sendError(res, 404, 'ROUTE_NOT_FOUND', 'Không có đường dẫn này');
    const params = url.pathname.match(route[1]).slice(1);
    try {
      await route[2]({ req, res, url, db, params });
    } catch (e) {
      console.error('[lỗi]', req.method, url.pathname, e.message);
      sendError(res, 500, 'SERVER_ERROR', 'Lỗi máy chủ');
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8641;
  createApp().listen(port, () => console.log(`laundry-api chạy ở http://localhost:${port}`));
}

module.exports = { createApp };
