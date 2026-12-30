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

const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

export function getCurrentLocalDateTime(now = new Date()) {
  const vietnamNow = new Date(now.getTime() + VIETNAM_OFFSET_MS);
  const year = vietnamNow.getUTCFullYear();
  const month = String(vietnamNow.getUTCMonth() + 1).padStart(2, '0');
  const day = String(vietnamNow.getUTCDate()).padStart(2, '0');
  const hours = String(vietnamNow.getUTCHours()).padStart(2, '0');
  const minutes = String(vietnamNow.getUTCMinutes()).padStart(2, '0');
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
}

export function isBookingNotStarted(booking, current = getCurrentLocalDateTime()) {
  return booking.date > current.date || (booking.date === current.date && booking.startTime > current.time);
}

export function isValidTimeRange(startTime, endTime) {
  return (
    typeof startTime === 'string' &&
    typeof endTime === 'string' &&
    TIME_RE.test(startTime) &&
    TIME_RE.test(endTime) &&
    endTime > startTime
  );
}
