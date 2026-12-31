// Gửi phản hồi JSON, gửi lỗi theo một khuôn, đọc thân yêu cầu JSON.
function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

// Khuôn lỗi chung: { error: { code, message } }
function sendError(res, status, code, message) {
  sendJson(res, status, { error: { code, message } });
}

// Trả về object đã đọc; thân rỗng thì {}; không phải object JSON thì null.
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      if (raw.trim() === '') return resolve({});
      try {
        const v = JSON.parse(raw);
        resolve(v !== null && typeof v === 'object' && !Array.isArray(v) ? v : null);
      } catch {
        resolve(null);
      }
    });
    req.on('error', reject);
  });
}

module.exports = { sendJson, sendError, readBody };
