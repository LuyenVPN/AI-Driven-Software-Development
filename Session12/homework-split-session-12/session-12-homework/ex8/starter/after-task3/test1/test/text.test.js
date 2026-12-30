// Test của Task 1 (foldText), viết tay từ tiêu chí 2 đến 6 của spec, trước khi có src/utils/text.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { foldText } = require('../src/utils/text');

test('foldText: chữ hoa thành chữ thường, bỏ dấu (tiêu chí 2, 3)', () => {
  assert.equal(foldText('ĐĂNG Nhập'), 'dang nhap');
});

test('foldText: chữ đ thành d (tiêu chí 4)', () => {
  assert.equal(foldText('Đặt phòng họp tầng 3'), 'dat phong hop tang 3');
});

test('foldText: bỏ khoảng trắng thừa ở đầu, cuối, giữa (tiêu chí 5)', () => {
  assert.equal(foldText('  đăng   nhập '), 'dang nhap');
});

test('foldText: rỗng, chỉ khoảng trắng hay không phải chuỗi thì ra chuỗi rỗng (tiêu chí 6)', () => {
  assert.equal(foldText(''), '');
  assert.equal(foldText('   '), '');
  assert.equal(foldText(undefined), '');
});
