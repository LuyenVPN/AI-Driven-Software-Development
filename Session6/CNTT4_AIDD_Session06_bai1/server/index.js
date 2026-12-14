import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return null;
  }
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const date = url.searchParams.get('date');
    const owner = url.searchParams.get('owner');
    if (date) {
      // Các giờ đã bị giữ trong ngày: chỉ lịch đang đặt, không lộ nội dung lịch của người khác.
      return send(response, 200, db
        .prepare("SELECT id, room_id, date, start_time, end_time FROM bookings WHERE date = ? AND status = 'booked' ORDER BY start_time")
        .all(date));
    }
    if (owner) {
      return send(response, 200, db
        .prepare(`SELECT bookings.*, rooms.name AS room_name FROM bookings JOIN rooms ON rooms.id = bookings.room_id
                  WHERE owner = ? ORDER BY date, start_time`)
        .all(owner));
    }
    return send(response, 400, {error: 'Cần chọn ngày hoặc người đặt'});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    const body = await readJson(request);
    if (!body) return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    const {roomId, owner, title, date, startTime, endTime} = body;
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ? AND status = 'booked'")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  const cancel = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'POST' && cancel) {
    const body = await readJson(request);
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(Number(cancel[1]));
    if (!booking) return send(response, 404, {error: 'Không tìm thấy lịch'});
    if (!body || body.owner !== booking.owner) return send(response, 403, {error: 'Bạn chỉ được hủy lịch của mình'});
    if (booking.status === 'cancelled') return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
    // Không xóa dòng: chỉ đổi trạng thái để lịch vẫn hiện là "Đã hủy".
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
    return send(response, 200, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
