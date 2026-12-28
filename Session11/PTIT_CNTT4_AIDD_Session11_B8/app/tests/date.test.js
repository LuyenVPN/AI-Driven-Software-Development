import assert from 'node:assert/strict';
import {test} from 'node:test';
import {isBookingNotStarted, isValidTimeRange} from '../src/date.js';

test('isBookingNotStarted: lịch ở ngày tương lai trả true', () => {
  assert.equal(
    isBookingNotStarted({date: '2026-12-29', startTime: '08:00'}, {date: '2026-12-28', time: '23:59'}),
    true,
  );
});

test('isBookingNotStarted: cùng ngày nhưng giờ bắt đầu sau giờ hiện tại trả true', () => {
  assert.equal(
    isBookingNotStarted({date: '2026-12-28', startTime: '15:01'}, {date: '2026-12-28', time: '15:00'}),
    true,
  );
});

test('isBookingNotStarted: cùng ngày và đúng giờ bắt đầu hoặc đã qua trả false', () => {
  assert.equal(
    isBookingNotStarted({date: '2026-12-28', startTime: '15:00'}, {date: '2026-12-28', time: '15:00'}),
    false,
  );
  assert.equal(
    isBookingNotStarted({date: '2026-12-28', startTime: '14:59'}, {date: '2026-12-28', time: '15:00'}),
    false,
  );
  assert.equal(
    isBookingNotStarted({date: '2026-12-27', startTime: '23:59'}, {date: '2026-12-28', time: '00:00'}),
    false,
  );
});

test('isValidTimeRange: nhận khung giờ HH:MM hợp lệ có giờ kết thúc sau giờ bắt đầu', () => {
  assert.equal(isValidTimeRange('09:00', '10:00'), true);
  assert.equal(isValidTimeRange('00:00', '23:59'), true);
});

test('isValidTimeRange: từ chối giờ kết thúc không sau giờ bắt đầu', () => {
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('11:00', '10:00'), false);
});

test('isValidTimeRange: từ chối định dạng không phải HH:MM hợp lệ', () => {
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('09:00', '24:00'), false);
  assert.equal(isValidTimeRange('09:60', '10:00'), false);
  assert.equal(isValidTimeRange('', '10:00'), false);
  assert.equal(isValidTimeRange(null, '10:00'), false);
});
