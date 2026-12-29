export function validateCancellation(booking) {
  if (booking.status === 'cancelled') {
    return {
      allowed: false,
      status: 409,
      error: 'Lịch này đã được hủy trước đó',
    };
  }

  return {allowed: true};
}
