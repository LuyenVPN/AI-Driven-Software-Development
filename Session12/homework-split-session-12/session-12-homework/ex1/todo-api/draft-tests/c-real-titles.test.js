// Bản nháp C của Hà: test Task 1 (foldText) trên tên việc thật trong data/tasks.json (chỉ đọc).
const test = require('node:test');
const assert = require('node:assert/strict');
const tasks = require('../data/task.json');
const { foldText } = require('../src/utils/text');

test('foldText: tên việc #1 bỏ dấu, chữ thường (tiêu chí 2, 3)', () => {
  assert.equal(foldText(tasks[0].title), 'duyet giao dien man hinh dang nhap');
});

test('foldText: tên việc #4 có chữ Đ (tiêu chí 4)', () => {
  assert.equal(foldText(tasks[3].title), 'dat phong hop tang 3');
});
