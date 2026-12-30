// Test của Task 2 (parseSort), Nam viết tay từ tiêu chí 5, 6, 7 của spec và mục Cách xếp đã chốt.
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseSort } = require('../src/utils/sort');

test('đọc sort: nhận đúng ba giá trị', () => {
  assert.deepStrictEqual(parseSort('due_date'), { key: 'due_date', desc: false });
  assert.deepStrictEqual(parseSort('-due_date'), { key: 'due_date', desc: true });
  assert.deepStrictEqual(parseSort('title'), { key: 'title', desc: false });
});

test('đọc sort: giá trị lạ, rỗng, viết hoa trả null (tiêu chí 5, 6, 7)', () => {
  assert.equal(parseSort('abc'), null);
  assert.equal(parseSort(''), null);
  assert.equal(parseSort('DUE_DATE'), null);
});
