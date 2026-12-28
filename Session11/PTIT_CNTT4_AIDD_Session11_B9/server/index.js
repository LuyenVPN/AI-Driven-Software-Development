import {existsSync, readFileSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {handleBookingRoutes} from './bookings.js';
import {db} from './db.js';

const distDir = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
const port = Number(process.env.PORT) || 5191;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const sendStatic = (response, filePath, headOnly) => {
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const content = readFileSync(filePath);
  response.writeHead(200, {
    'content-type': contentType,
    'content-length': content.length,
  });
  response.end(headOnly ? undefined : content);
};

const serveFrontend = (request, response, pathname) => {
  const headOnly = request.method === 'HEAD';
  const cleanPath = decodeURIComponent(pathname).replace(/^\/+/, '');
  const targetPath = resolve(distDir, cleanPath || 'index.html');

  if (targetPath !== distDir && !targetPath.startsWith(`${distDir}${sep}`)) {
    response.writeHead(403, {'content-type': 'text/plain; charset=utf-8'});
    return response.end('Forbidden');
  }

  if (existsSync(targetPath) && statSync(targetPath).isFile()) {
    return sendStatic(response, targetPath, headOnly);
  }

  if (!extname(pathname)) {
    const indexPath = join(distDir, 'index.html');
    if (existsSync(indexPath)) {
      return sendStatic(response, indexPath, headOnly);
    }
  }

  response.writeHead(404, {'content-type': 'text/plain; charset=utf-8'});
  return response.end('Not found');
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/health') {
    return send(response, 200, {ok: true});
  }
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT * FROM rooms ORDER BY id').all();
    if (!date) return send(response, 200, rooms);

    const slotStmt = db.prepare(
      "SELECT start_time AS startTime, end_time AS endTime FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' ORDER BY start_time ASC",
    );
    const enriched = rooms.map((room) => ({...room, bookedSlots: slotStmt.all(room.id, date)}));
    return send(response, 200, enriched);
  }

  if (await handleBookingRoutes(request, response, url, send)) {
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    return send(response, 404, {error: 'Không tìm thấy'});
  }
  if (request.method === 'GET' || request.method === 'HEAD') {
    try {
      return serveFrontend(request, response, url.pathname);
    } catch {
      response.writeHead(400, {'content-type': 'text/plain; charset=utf-8'});
      return response.end('Bad request');
    }
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(port, () => console.log(`App listening on port ${port}`));
