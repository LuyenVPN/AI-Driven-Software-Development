// Bản nháp B của Hà: test Task 1 (foldText), viết trước khi có src/utils/text.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { foldText } = require('../src/utils/text');

test('foldText: chữ đ thành d (tiêu chí 4)', () => {
  assert.equal(foldText('Đặt phòng họp tầng 3'), 'dat phong hop tang 3';
});

test('foldText: chữ đ thường ở giữa câu cũng thành d (tiêu chí 4)', () => {
  assert.equal(foldText('Hợp đồng'), 'hop dong');
});
