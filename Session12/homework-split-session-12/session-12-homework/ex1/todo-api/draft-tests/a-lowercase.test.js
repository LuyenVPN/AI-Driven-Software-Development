// Bản nháp A của Hà: test Task 1 (foldText), viết trước khi có src/utils/text.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { foldText } = require('../src/utils/text');

test('foldText: chữ hoa thành chữ thường, bỏ dấu (tiêu chí 2, 3)', () => {
  assert.equal(foldText('ĐĂNG Nhập'), 'dang nhap');
});

test('foldText: rỗng thì ra chuỗi rỗng (tiêu chí 6)', () => {
  assert.equal(foldText(''), '');
});
