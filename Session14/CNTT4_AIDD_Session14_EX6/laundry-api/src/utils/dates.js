// Ngày giờ theo giờ máy của tiệm (giờ Việt Nam), dạng "YYYY-MM-DD HH:MM:SS".
// Test và lệnh gọi thử đặt giờ hiện tại được qua biến LAUNDRY_API_NOW.
function now() {
  if (process.env.LAUNDRY_API_NOW) return process.env.LAUNDRY_API_NOW;
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// Chuỗi có dạng YYYY-MM-DD và là ngày có thật.
function isDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

module.exports = { now, isDate };
