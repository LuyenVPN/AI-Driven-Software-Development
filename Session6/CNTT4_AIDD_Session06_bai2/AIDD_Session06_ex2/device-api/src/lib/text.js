// Hàm chữ dùng chung cho mã thiết bị và tên người.

// Mã thiết bị chuẩn: bỏ khoảng trắng hai đầu, viết hoa (" lt-2 " thành "LT-2").
function normalizeCode(code) {
  return String(code).trim().toUpperCase();
}

// So hai mã để xếp: theo phần chữ, rồi theo số (LT-2 đứng trước LT-10).
function compareCode(a, b) {
  const [pa, na] = a.split('-');
  const [pb, nb] = b.split('-');
  if (pa !== pb) return pa < pb ? -1 : 1;
  return Number(na) - Number(nb);
}

// Hai tên người có phải một người không (không phân biệt hoa thường, khoảng trắng thừa).
function sameName(a, b) {
  const clean = (s) => String(s).trim().replace(/\s+/g, ' ').toLowerCase();
  return clean(a) === clean(b);
}

module.exports = { normalizeCode, compareCode, sameName };
