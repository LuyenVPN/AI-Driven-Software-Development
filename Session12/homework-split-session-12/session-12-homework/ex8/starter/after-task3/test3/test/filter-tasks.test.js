// Test của Task 3 (filterTasks), viết tay từ tiêu chí 1, 3, 4, 6 đến 12 của spec, trên dữ liệu thật data/tasks.json (chỉ đọc).
const test = require('node:test');
const assert = require('node:assert/strict');
const tasks = require('../data/tasks.json');
const { parseTaskFilter, filterTasks } = require('../src/utils/task-filter');

// Lọc theo chuỗi tham số như app gửi, trả các số việc.
const idsFor = query => filterTasks(tasks, parseTaskFilter(new URLSearchParams(query)).filter).map(t => t.id);

test('filterTasks: tìm theo một phần tên, gõ không dấu (tiêu chí 1, 3)', () => {
  assert.deepStrictEqual(idsFor('q=dang nhap'), [1, 5]);
});

test('filterTasks: chữ đ gõ thành d (tiêu chí 4)', () => {
  assert.deepStrictEqual(idsFor('q=dat phong'), [4]);
});

test('filterTasks: ô tìm rỗng trả đủ sáu việc (tiêu chí 6)', () => {
  assert.deepStrictEqual(idsFor('q='), [1, 2, 3, 4, 5, 6]);
});

test('filterTasks: không có việc nào khớp thì ra mảng rỗng (tiêu chí 7)', () => {
  assert.deepStrictEqual(idsFor('q=thanh toán'), []);
});

test('filterTasks: kết hợp ô tìm, người phụ trách và done (tiêu chí 9, 10)', () => {
  assert.deepStrictEqual(idsFor('assignee_id=3&done=false'), [5]);
  assert.deepStrictEqual(idsFor('q=bao cao&assignee_id=2&done=false'), [3]);
});

test('filterTasks: khoảng hạn tính cả hai đầu, bỏ việc chưa có hạn (tiêu chí 11, 12)', () => {
  assert.deepStrictEqual(idsFor('due_from=2026-12-10&due_to=2026-12-14'), [2, 3, 5]);
  assert.deepStrictEqual(idsFor('due_to=2026-12-31'), [1, 2, 3, 5, 6]);
});
