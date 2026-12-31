// Báo cáo doanh thu cho chủ tiệm.
const { sendJson, sendError } = require('../utils/http');
const { isDate } = require('../utils/dates');
const { vnd } = require('../utils/money');

// GET /reports/revenue?from=YYYY-MM-DD&to=YYYY-MM-DD
// Tổng tiền các đơn đã trả từ ngày from đến hết ngày to (tính cả hai ngày).
function handleRevenue({ res, url, db }) {
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  if (!isDate(from) || !isDate(to)) return sendError(res, 400, 'INVALID_DATE', 'from và to phải có dạng YYYY-MM-DD');
  if (from > to) return sendError(res, 400, 'INVALID_DATE', 'from phải trước hoặc bằng to');
  const rows = db.prepare(
    "SELECT id, customer_id, amount, returned_at FROM orders WHERE status = 'returned' AND returned_at >= ? AND returned_at <= ? ORDER BY returned_at, id"
  ).all(from, to);
  const total = rows.reduce((s, d) => s + d.amount, 0);
  sendJson(res, 200, { from, to, order_count: rows.length, total_amount: total, total_amount_text: vnd(total), orders: rows });
}

module.exports = { handleRevenue };
