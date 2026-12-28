import test from 'node:test';
import assert from 'node:assert/strict';

import {isBookingNotStarted, isValidTimeRange} from '../src/date.js';

test('isBookingNotStarted returns true for a future date', () => {
  assert.equal(
    isBookingNotStarted(
      {date: '2026-12-29', startTime: '09:00'},
      {date: '2026-12-28', time: '10:00'},
    ),
    true,
  );
});

test('isBookingNotStarted returns true only before start time on the current date', () => {
  assert.equal(
    isBookingNotStarted(
      {date: '2026-12-28', startTime: '10:01'},
      {date: '2026-12-28', time: '10:00'},
    ),
    true,
  );
  assert.equal(
    isBookingNotStarted(
      {date: '2026-12-28', startTime: '10:00'},
      {date: '2026-12-28', time: '10:00'},
    ),
    false,
  );
  assert.equal(
    isBookingNotStarted(
      {date: '2026-12-28', startTime: '09:59'},
      {date: '2026-12-28', time: '10:00'},
    ),
    false,
  );
});

test('isBookingNotStarted returns false for a past date', () => {
  assert.equal(
    isBookingNotStarted(
      {date: '2026-12-27', startTime: '23:00'},
      {date: '2026-12-28', time: '10:00'},
    ),
    false,
  );
});

test('isValidTimeRange accepts correctly formatted, ordered times', () => {
  assert.equal(isValidTimeRange('09:00', '10:30'), true);
  assert.equal(isValidTimeRange('00:00', '23:59'), true);
});

test('isValidTimeRange rejects invalid format or end time not after start time', () => {
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('09:00', '9:30'), false);
  assert.equal(isValidTimeRange('24:00', '25:00'), false);
  assert.equal(isValidTimeRange('09:00', '09:00'), false);
  assert.equal(isValidTimeRange('10:00', '09:00'), false);
});
