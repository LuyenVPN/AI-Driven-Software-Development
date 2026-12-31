const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizePhone } = require('../src/utils/phone');

test('normalizePhone: +84 và dấu cách thành số 0 ở đầu', () => {
  assert.equal(normalizePhone('+84 900 000 101'), '0900000101');
  assert.equal(normalizePhone('0900.000.101'), '0900000101');
  assert.equal(normalizePhone('12345'), null);
});
