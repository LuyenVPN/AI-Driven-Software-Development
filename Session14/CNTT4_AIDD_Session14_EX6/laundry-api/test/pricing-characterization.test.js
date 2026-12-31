// Test bao quanh src/pricing.js do Hà viết sẵn (21/12/2026): ghi lại hành vi đang có trước khi dọn, kể cả chỗ lạ.
// Mỗi dòng: [kg hoặc số món, gấp, thành viên, tiền, dòng hóa đơn]. Số chép từ lần chạy thật của mã cũ, không tính lại.
// Chỗ lạ đã ghi (chưa sửa): thành viên đúng 5 kg, 5 món không được giảm (README ghi "từ 5 kg"); dịch vụ lạ trả -1.
// Không sửa tệp này khi dọn: test đỏ nghĩa là bước dọn đã đổi hành vi.
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

test('bao quanh: giặt sấy (wash_dry), 24 trường hợp', () => {
  const rows = [
    [1, false, false, 45000, "Giặt sấy 3 kg x 15.000đ = 45.000đ"],
    [1, true, false, 68000, "Giặt sấy 3 kg x 15.000đ, gấp +50% = 68.000đ"],
    [1, false, true, 45000, "Giặt sấy 3 kg x 15.000đ = 45.000đ"],
    [1, true, true, 68000, "Giặt sấy 3 kg x 15.000đ, gấp +50% = 68.000đ"],
    [3, false, false, 45000, "Giặt sấy 3 kg x 15.000đ = 45.000đ"],
    [3, true, false, 68000, "Giặt sấy 3 kg x 15.000đ, gấp +50% = 68.000đ"],
    [3, false, true, 45000, "Giặt sấy 3 kg x 15.000đ = 45.000đ"],
    [3, true, true, 68000, "Giặt sấy 3 kg x 15.000đ, gấp +50% = 68.000đ"],
    [4.2, false, false, 68000, "Giặt sấy 4,5 kg x 15.000đ = 68.000đ"],
    [4.2, true, false, 101000, "Giặt sấy 4,5 kg x 15.000đ, gấp +50% = 101.000đ"],
    [4.2, false, true, 68000, "Giặt sấy 4,5 kg x 15.000đ = 68.000đ"],
    [4.2, true, true, 101000, "Giặt sấy 4,5 kg x 15.000đ, gấp +50% = 101.000đ"],
    [5, false, false, 75000, "Giặt sấy 5 kg x 15.000đ = 75.000đ"],
    [5, true, false, 113000, "Giặt sấy 5 kg x 15.000đ, gấp +50% = 113.000đ"],
    [5, false, true, 75000, "Giặt sấy 5 kg x 15.000đ = 75.000đ"],
    [5, true, true, 113000, "Giặt sấy 5 kg x 15.000đ, gấp +50% = 113.000đ"],
    [5.5, false, false, 83000, "Giặt sấy 5,5 kg x 15.000đ = 83.000đ"],
    [5.5, true, false, 124000, "Giặt sấy 5,5 kg x 15.000đ, gấp +50% = 124.000đ"],
    [5.5, false, true, 74000, "Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ"],
    [5.5, true, true, 111000, "Giặt sấy 5,5 kg x 15.000đ, thành viên -10%, gấp +50% = 111.000đ"],
    [7, false, false, 105000, "Giặt sấy 7 kg x 15.000đ = 105.000đ"],
    [7, true, false, 158000, "Giặt sấy 7 kg x 15.000đ, gấp +50% = 158.000đ"],
    [7, false, true, 95000, "Giặt sấy 7 kg x 15.000đ, thành viên -10% = 95.000đ"],
    [7, true, true, 142000, "Giặt sấy 7 kg x 15.000đ, thành viên -10%, gấp +50% = 142.000đ"],
  ];
  for (const [kg, rush, member, price, line] of rows) {
    const d = { service: 'wash_dry', kg, rush, member };
    assert.equal(calculatePrice(d), price, JSON.stringify(d));
    assert.equal(invoiceLine(d), line, JSON.stringify(d));
  }
});

test('bao quanh: giặt ủi (wash_iron), 20 trường hợp', () => {
  const rows = [
    [1, false, false, 75000, "Giặt ủi 3 kg x 25.000đ = 75.000đ"],
    [1, true, false, 113000, "Giặt ủi 3 kg x 25.000đ, gấp +50% = 113.000đ"],
    [1, false, true, 75000, "Giặt ủi 3 kg x 25.000đ = 75.000đ"],
    [1, true, true, 113000, "Giặt ủi 3 kg x 25.000đ, gấp +50% = 113.000đ"],
    [3.2, false, false, 88000, "Giặt ủi 3,5 kg x 25.000đ = 88.000đ"],
    [3.2, true, false, 131000, "Giặt ủi 3,5 kg x 25.000đ, gấp +50% = 131.000đ"],
    [3.2, false, true, 88000, "Giặt ủi 3,5 kg x 25.000đ = 88.000đ"],
    [3.2, true, true, 131000, "Giặt ủi 3,5 kg x 25.000đ, gấp +50% = 131.000đ"],
    [5, false, false, 125000, "Giặt ủi 5 kg x 25.000đ = 125.000đ"],
    [5, true, false, 188000, "Giặt ủi 5 kg x 25.000đ, gấp +50% = 188.000đ"],
    [5, false, true, 125000, "Giặt ủi 5 kg x 25.000đ = 125.000đ"],
    [5, true, true, 188000, "Giặt ủi 5 kg x 25.000đ, gấp +50% = 188.000đ"],
    [5.5, false, false, 138000, "Giặt ủi 5,5 kg x 25.000đ = 138.000đ"],
    [5.5, true, false, 206000, "Giặt ủi 5,5 kg x 25.000đ, gấp +50% = 206.000đ"],
    [5.5, false, true, 124000, "Giặt ủi 5,5 kg x 25.000đ, thành viên -10% = 124.000đ"],
    [5.5, true, true, 186000, "Giặt ủi 5,5 kg x 25.000đ, thành viên -10%, gấp +50% = 186.000đ"],
    [6.3, false, false, 163000, "Giặt ủi 6,5 kg x 25.000đ = 163.000đ"],
    [6.3, true, false, 244000, "Giặt ủi 6,5 kg x 25.000đ, gấp +50% = 244.000đ"],
    [6.3, false, true, 146000, "Giặt ủi 6,5 kg x 25.000đ, thành viên -10% = 146.000đ"],
    [6.3, true, true, 219000, "Giặt ủi 6,5 kg x 25.000đ, thành viên -10%, gấp +50% = 219.000đ"],
  ];
  for (const [kg, rush, member, price, line] of rows) {
    const d = { service: 'wash_iron', kg, rush, member };
    assert.equal(calculatePrice(d), price, JSON.stringify(d));
    assert.equal(invoiceLine(d), line, JSON.stringify(d));
  }
});

test('bao quanh: ủi (iron), 20 trường hợp', () => {
  const rows = [
    [1.2, false, false, 24000, "Ủi 2 kg x 12.000đ = 24.000đ"],
    [1.2, true, false, 31000, "Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ"],
    [1.2, false, true, 24000, "Ủi 2 kg x 12.000đ = 24.000đ"],
    [1.2, true, true, 31000, "Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ"],
    [2, false, false, 24000, "Ủi 2 kg x 12.000đ = 24.000đ"],
    [2, true, false, 31000, "Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ"],
    [2, false, true, 24000, "Ủi 2 kg x 12.000đ = 24.000đ"],
    [2, true, true, 31000, "Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ"],
    [3.5, false, false, 42000, "Ủi 3,5 kg x 12.000đ = 42.000đ"],
    [3.5, true, false, 55000, "Ủi 3,5 kg x 12.000đ, gấp +30% = 55.000đ"],
    [3.5, false, true, 42000, "Ủi 3,5 kg x 12.000đ = 42.000đ"],
    [3.5, true, true, 55000, "Ủi 3,5 kg x 12.000đ, gấp +30% = 55.000đ"],
    [5, false, false, 60000, "Ủi 5 kg x 12.000đ = 60.000đ"],
    [5, true, false, 78000, "Ủi 5 kg x 12.000đ, gấp +30% = 78.000đ"],
    [5, false, true, 60000, "Ủi 5 kg x 12.000đ = 60.000đ"],
    [5, true, true, 78000, "Ủi 5 kg x 12.000đ, gấp +30% = 78.000đ"],
    [6, false, false, 72000, "Ủi 6 kg x 12.000đ = 72.000đ"],
    [6, true, false, 94000, "Ủi 6 kg x 12.000đ, gấp +30% = 94.000đ"],
    [6, false, true, 65000, "Ủi 6 kg x 12.000đ, thành viên -10% = 65.000đ"],
    [6, true, true, 84000, "Ủi 6 kg x 12.000đ, thành viên -10%, gấp +30% = 84.000đ"],
  ];
  for (const [kg, rush, member, price, line] of rows) {
    const d = { service: 'iron', kg, rush, member };
    assert.equal(calculatePrice(d), price, JSON.stringify(d));
    assert.equal(invoiceLine(d), line, JSON.stringify(d));
  }
});

test('bao quanh: giặt khô (dry_clean), 16 trường hợp', () => {
  const rows = [
    [0, false, false, 0, "Giặt khô 0 món x 60.000đ = 0đ"],
    [0, true, false, 0, "Giặt khô 0 món x 60.000đ, gấp +50% = 0đ"],
    [0, false, true, 0, "Giặt khô 0 món x 60.000đ = 0đ"],
    [0, true, true, 0, "Giặt khô 0 món x 60.000đ, gấp +50% = 0đ"],
    [2, false, false, 120000, "Giặt khô 2 món x 60.000đ = 120.000đ"],
    [2, true, false, 180000, "Giặt khô 2 món x 60.000đ, gấp +50% = 180.000đ"],
    [2, false, true, 120000, "Giặt khô 2 món x 60.000đ = 120.000đ"],
    [2, true, true, 180000, "Giặt khô 2 món x 60.000đ, gấp +50% = 180.000đ"],
    [5, false, false, 300000, "Giặt khô 5 món x 60.000đ = 300.000đ"],
    [5, true, false, 450000, "Giặt khô 5 món x 60.000đ, gấp +50% = 450.000đ"],
    [5, false, true, 300000, "Giặt khô 5 món x 60.000đ = 300.000đ"],
    [5, true, true, 450000, "Giặt khô 5 món x 60.000đ, gấp +50% = 450.000đ"],
    [6, false, false, 360000, "Giặt khô 6 món x 60.000đ = 360.000đ"],
    [6, true, false, 540000, "Giặt khô 6 món x 60.000đ, gấp +50% = 540.000đ"],
    [6, false, true, 324000, "Giặt khô 6 món x 60.000đ, thành viên -10% = 324.000đ"],
    [6, true, true, 486000, "Giặt khô 6 món x 60.000đ, thành viên -10%, gấp +50% = 486.000đ"],
  ];
  for (const [item_count, rush, member, price, line] of rows) {
    const d = { service: 'dry_clean', item_count, rush, member };
    assert.equal(calculatePrice(d), price, JSON.stringify(d));
    assert.equal(invoiceLine(d), line, JSON.stringify(d));
  }
});

test('bao quanh: thành viên đúng 5 kg không được giảm (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({"service":"wash_iron","kg":5,"rush":false,"member":true}), 125000);
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 5, member: true }), 300000);
});

test('bao quanh: dịch vụ lạ trả -1 (chỗ lạ đang được dùng: POST /orders kiểm amount < 0)', () => {
  assert.equal(calculatePrice({"service":"dry","kg":3}), -1);
  assert.equal(invoiceLine({"service":"dry","kg":3}), "Dịch vụ không rõ: dry");
});
