// Test của Task 2 (parseTaskFilter), viết tay từ tiêu chí 14 đến 19 của spec, trước khi có src/utils/task-filter.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTaskFilter } = require('../src/utils/task-filter');

const parse = query => parseTaskFilter(new URLSearchParams(query));

test('parseTaskFilter: đọc đủ năm tham số', () => {
  assert.deepStrictEqual(parse('q=bao cao&done=false&assignee_id=2&due_from=2026-12-10&due_to=2026-12-14'), {
    filter: { q: 'bao cao', done: false, assigneeId: 2, dueFrom: '2026-12-10', dueTo: '2026-12-14' },
  });
});

test('parseTaskFilter: không gửi tham số nào thì không lọc gì', () => {
  assert.deepStrictEqual(parse(''), { filter: { q: '', done: null, assigneeId: null, dueFrom: null, dueTo: null } });
});

test('parseTaskFilter: assignee_id sai dạng hoặc rỗng là lỗi (tiêu chí 14, 17)', () => {
  assert.equal(typeof parse('assignee_id=abc').error, 'string');
  assert.equal(typeof parse('assignee_id=').error, 'string');
});

test('parseTaskFilter: ngày không có thật là lỗi (tiêu chí 15)', () => {
  assert.equal(typeof parse('due_from=2026-02-30').error, 'string');
});

test('parseTaskFilter: khoảng hạn ngược là lỗi (tiêu chí 16)', () => {
  assert.equal(typeof parse('due_from=2026-12-14&due_to=2026-12-10').error, 'string');
});

test('parseTaskFilter: tham số lạ là lỗi, kể cả khi đi cùng tham số đúng (tiêu chí 18)', () => {
  assert.equal(typeof parse('assignee=3').error, 'string');
  assert.equal(typeof parse('q=x&assignee=3').error, 'string');
});

test('parseTaskFilter: done=maybe vẫn là lỗi như trước (tiêu chí 19)', () => {
  assert.equal(typeof parse('done=maybe').error, 'string');
});
