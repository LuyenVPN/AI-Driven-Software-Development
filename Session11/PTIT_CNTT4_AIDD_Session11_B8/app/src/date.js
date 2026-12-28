export function formatDateVN(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function addDaysISO(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const utc = Date.UTC(year, month - 1, day + days);
  return new Date(utc).toISOString().slice(0, 10);
}

export function generateWeeklyDates(startDate, weeks) {
  const dates = [];
  for (let i = 0; i < weeks; i += 1) {
    dates.push(addDaysISO(startDate, i * 7));
  }
  return dates;
}

const TIME_HH_MM_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidTimeRange(startTime, endTime) {
  return (
    typeof startTime === 'string' &&
    typeof endTime === 'string' &&
    TIME_HH_MM_PATTERN.test(startTime) &&
    TIME_HH_MM_PATTERN.test(endTime) &&
    endTime > startTime
  );
}

export function isBookingNotStarted(booking, current) {
  if (!booking || !current) return false;
  return booking.date > current.date || (booking.date === current.date && booking.startTime > current.time);
}
