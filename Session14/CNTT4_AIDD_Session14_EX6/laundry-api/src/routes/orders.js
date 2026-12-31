// Đơn giặt: nhận đơn, xem đơn, trả đồ.
const { sendJson, sendError, readBody } = require('../utils/http');
const { normalizePhone } = require('../utils/phone');
const { now } = require('../utils/dates');
const { calculatePrice, invoiceLine } = require('../pricing');

function readOrder(db, id) {
  return db.prepare(`SELECT d.*, k.name AS customer_name, k.phone, k.member
    FROM orders d JOIN customers k ON k.id = d.customer_id WHERE d.id = ?`).get(id);
}

function toJson(d) {
  return {
    id: d.id, customer_id: d.customer_id, customer_name: d.customer_name, service: d.service,
    kg: d.kg, item_count: d.item_count, rush: d.rush === 1, amount: d.amount,
    status: d.status, received_at: d.received_at, returned_at: d.returned_at,
  };
}

// POST /orders  { phone, name (khách mới), service, kg | item_count, rush }
async function handleCreateOrder({ req, res, db }) {
  const b = await readBody(req);
  if (!b) return sendError(res, 400, 'INVALID_BODY', 'Thân yêu cầu phải là JSON');
  const phone = normalizePhone(b.phone);
  if (!phone) return sendError(res, 400, 'INVALID_PHONE', 'Số điện thoại không đúng');
  let customer = db.prepare('SELECT id, member FROM customers WHERE phone = ?').get(phone);
  if (!customer) {
    if (typeof b.name !== 'string' || !b.name.trim()) return sendError(res, 400, 'NAME_REQUIRED', 'Khách mới cần tên');
    const r = db.prepare('INSERT INTO customers (name, phone, member) VALUES (?, ?, 0)').run(b.name.trim(), phone);
    customer = { id: Number(r.lastInsertRowid), member: 0 };
  }
  const d = {
    service: b.service,
    kg: b.service === 'dry_clean' ? null : Number(b.kg),
    item_count: b.service === 'dry_clean' ? Number(b.item_count) : null,
    rush: b.rush === true,
    member: customer.member === 1,
  };
  if (d.kg !== null && !(d.kg > 0)) return sendError(res, 400, 'INVALID_KG', 'kg phải là số lớn hơn 0');
  if (d.item_count !== null && !(Number.isInteger(d.item_count) && d.item_count > 0)) return sendError(res, 400, 'INVALID_ITEM_COUNT', 'item_count phải là số nguyên lớn hơn 0');
  const amount = calculatePrice(d);
  if (amount < 0) return sendError(res, 400, 'UNKNOWN_SERVICE', 'Dịch vụ không có trong bảng giá');
  const r = db.prepare(`INSERT INTO orders (customer_id, service, kg, item_count, rush, amount, status, received_at)
    VALUES (?, ?, ?, ?, ?, ?, 'washing', ?)`).run(customer.id, d.service, d.kg, d.item_count, d.rush ? 1 : 0, amount, now());
  sendJson(res, 201, toJson(readOrder(db, Number(r.lastInsertRowid))));
}

// GET /orders/:id -> đơn kèm dòng hóa đơn
function handleGetOrder({ res, db, params }) {
  const d = readOrder(db, Number(params[0]));
  if (!d) return sendError(res, 404, 'ORDER_NOT_FOUND', 'Không có đơn này');
  const invoice = invoiceLine({ service: d.service, kg: d.kg, item_count: d.item_count, rush: d.rush === 1, member: d.member === 1 });
  sendJson(res, 200, { ...toJson(d), invoice });
}

// POST /orders/:id/return -> khách nhận đồ, ghi giờ trả
function handleReturnOrder({ res, db, params }) {
  const id = Number(params[0]);
  const order = readOrder(db, id);
  if (!order) return sendError(res, 404, 'ORDER_NOT_FOUND', 'Không có đơn này');
  if (order.status === 'returned') return sendError(res, 409, 'ALREADY_RETURNED', 'Đơn này đã trả');
  const returnedAt = now();
  db.prepare('UPDATE orders SET status = ?, returned_at = ? WHERE id = ?').run('returned', returnedAt, id);
  sendJson(res, 200, toJson(readOrder(db, id)));
}

module.exports = { handleCreateOrder, handleGetOrder, handleReturnOrder };
