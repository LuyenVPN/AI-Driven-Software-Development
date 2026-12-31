// Chuẩn hóa số điện thoại: bỏ dấu cách, dấu chấm, dấu gạch; "+84" hoặc "84" ở đầu đổi thành "0".
// Trả về chuỗi 10 chữ số bắt đầu bằng 0, hoặc null nếu không phải số điện thoại.
function normalizePhone(s) {
  if (typeof s !== 'string') return null;
  let x = s.replace(/[\s.-]/g, '');
  if (x.startsWith('+84')) x = '0' + x.slice(3);
  else if (/^84\d{9}$/.test(x)) x = '0' + x.slice(2);
  return /^0\d{9}$/.test(x) ? x : null;
}

module.exports = { normalizePhone };
