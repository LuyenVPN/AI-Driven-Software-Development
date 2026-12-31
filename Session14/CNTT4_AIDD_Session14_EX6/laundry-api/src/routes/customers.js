// Khách của tiệm.
const { sendJson, sendError } = require('../utils/http');

// GET /customers/:id -> thông tin khách và số đơn đã gửi
function handleGetCustomer({ res, db, params }) {
  const customer = db.prepare('SELECT id, name, phone, member FROM customers WHERE id = ?').get(Number(params[0]));
  if (!customer) return sendError(res, 404, 'CUSTOMER_NOT_FOUND', 'Không có khách này');
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM orders WHERE customer_id = ?').get(customer.id);
  sendJson(res, 200, { id: customer.id, name: customer.name, phone: customer.phone, member: customer.member === 1, order_count: n });
}

module.exports = { handleGetCustomer };
