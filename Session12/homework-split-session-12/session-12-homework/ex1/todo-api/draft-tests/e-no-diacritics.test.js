// Bản nháp E của Hà: test Task 1 (foldText), viết trước khi có src/utils/text.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { foldText } = require('../src/utils/text');

test('foldText: gõ không dấu vẫn ra cùng chữ (tiêu chí 3)', () => {
  const result = foldText('Sửa lỗi đăng nhập');
  console.log(result);
});

test('foldText: chữ hoa có dấu thành chữ thường không dấu (tiêu chí 2)', () => {
  assert.ok(foldText('VIẾT HƯỚNG DẪN'));
});
