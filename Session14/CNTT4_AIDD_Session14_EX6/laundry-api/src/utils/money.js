// Định dạng tiền Việt: 53000 -> "53.000đ".
function vnd(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
}

module.exports = { vnd };
