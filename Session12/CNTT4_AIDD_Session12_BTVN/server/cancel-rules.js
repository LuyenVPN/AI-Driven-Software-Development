export function getCurrentTime() {
  if (process.env.APP_NOW) {
    const parsed = new Date(process.env.APP_NOW);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

export function hasBookingStarted(booking, now = getCurrentTime()) {
  if (!booking?.date || !booking?.startTime) return false;
  const startAt = new Date(`${booking.date}T${booking.startTime}:00`);
  if (Number.isNaN(startAt.getTime())) return false;
  return startAt.getTime() <= now.getTime();
}

export function validateCancellation(booking, now = getCurrentTime()) {
  if (booking.status === 'cancelled') {
    return {
      allowed: false,
      status: 409,
      error: 'Lịch này đã được hủy trước đó',
    };
  }

  if (hasBookingStarted(booking, now)) {
    return {
      allowed: false,
      status: 409,
      error: 'Không thể hủy lịch đã bắt đầu',
    };
  }

  return {allowed: true};
}
