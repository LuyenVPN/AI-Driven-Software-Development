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
