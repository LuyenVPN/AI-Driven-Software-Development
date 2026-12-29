// Test của Task 1 (compareByDue), Nam viết tay từ tiêu chí 1 của spec trước khi có src/utils/sort.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const tasks = require('../data/tasks.json');
const { compareByDue } = require('../src/utils/sort');

const ids = list => list.map(t => t.id);

test('theo hạn: hạn sớm trước, việc #4 chưa có hạn ở cuối (tiêu chí 1)', () => {
  assert.deepStrictEqual(ids([...tasks].sort(compareByDue)), [1, 2, 5, 3, 6, 4]);
});

test('theo hạn: việc chưa có hạn đứng sau việc có hạn', () => {
  const noDue = { id: 4, due_date: null };
  const late = { id: 6, due_date: '2026-12-18' };
  assert.ok(compareByDue(noDue, late) > 0);
  assert.ok(compareByDue(late, noDue) < 0);
});

test('theo hạn: cùng hạn thì số việc nhỏ trước', () => {
  const first = { id: 2, due_date: '2026-12-10' };
  const second = { id: 7, due_date: '2026-12-10' };
  assert.ok(compareByDue(first, second) < 0);
  assert.ok(compareByDue(second, first) > 0);
});
