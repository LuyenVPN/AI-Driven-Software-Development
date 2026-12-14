const test = require('node:test');
const assert = require('node:assert');
const { normalizeCode, compareCode, sameName } = require('../src/lib/text');

test('normalizeCode bỏ khoảng trắng, viết hoa', () => {
  assert.strictEqual(normalizeCode(' lt-2 '), 'LT-2');
});

test('compareCode xếp LT-2 trước LT-10', () => {
  assert.deepStrictEqual(['LT-10', 'MC-1', 'LT-2'].sort(compareCode), ['LT-2', 'LT-10', 'MC-1']);
});

test('sameName không phân biệt hoa thường, khoảng trắng thừa', () => {
  assert.strictEqual(sameName('  Ngọc  Hà ', 'ngọc hà'), true);
  assert.strictEqual(sameName('Nam', 'Hà'), false);
});
