// Chuẩn hóa chữ để tìm: bỏ khoảng trắng thừa, chữ thường, bỏ dấu tiếng Việt (cả chữ đ).
const { cleanTitle } = require('./input');

// "  ĐĂNG   Nhập " -> "dang nhap"; chuỗi rỗng, chỉ khoảng trắng hoặc không phải chuỗi -> "".
function foldText(text) {
  const clean = cleanTitle(text);
  if (clean === null) return '';
  return clean
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

module.exports = { foldText };
