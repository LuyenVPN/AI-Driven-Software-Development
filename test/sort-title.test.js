// Test của Task 3 (compareByTitle), Nam viết tay từ tiêu chí 3 của spec.
const test = require('node:test');
const assert = require('node:assert/strict');
const tasks = require('../data/tasks.json');
const { compareByTitle } = require('../src/utils/sort');

const ids = list => list.map(t => t.id);

test('theo tên: thứ tự chữ cái tiếng Việt, Đ sau D (tiêu chí 3)', () => {
  assert.deepStrictEqual(ids([...tasks].sort(compareByTitle)), [2, 1, 4, 3, 5, 6]);
});

test('theo tên: cùng tên thì số việc nhỏ trước', () => {
  const first = { id: 3, title: 'Gửi báo cáo tuần' };
  const second = { id: 8, title: 'Gửi báo cáo tuần' };
  assert.ok(compareByTitle(first, second) < 0);
  assert.ok(compareByTitle(second, first) > 0);
});
