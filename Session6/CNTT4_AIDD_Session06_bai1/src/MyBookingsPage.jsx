import {useCallback, useEffect, useRef, useState} from 'react';
import {CURRENT_USER, formatDate, timeRange} from './format.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState(null);
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState(null);
  const dialog = useRef(null);

  const load = useCallback(() => {
    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`).then((response) => response.json()).then(setBookings)
      .catch(() => setMessage({ok: false, text: 'Không tải được lịch của bạn'}));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (pending) dialog.current?.showModal();
    else dialog.current?.close();
  }, [pending]);

  const cancel = async () => {
    const booking = pending;
    setPending(null);
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {method: 'POST', body: JSON.stringify({owner: CURRENT_USER})});
      const result = await response.json();
      setMessage(response.ok ? {ok: true, text: `Đã hủy lịch "${booking.title}"`} : {ok: false, text: result.error});
    } catch {
      setMessage({ok: false, text: 'Không kết nối được máy chủ, vui lòng thử lại'});
    }
    load();
  };

  return (
    <section>
      <h2>Lịch của tôi</h2>
      {message && <p className={message.ok ? 'notice notice-ok' : 'notice notice-error'} role="status">{message.text}</p>}
      {bookings === null ? <p>Đang tải…</p> : bookings.length === 0 ? <p>Bạn chưa đặt lịch nào.</p> : (
        <ul className="card-grid">
          {bookings.map((booking) => {
            const cancelled = booking.status === 'cancelled';
            return (
              <li key={booking.id} className="card">
                <h3>{booking.title}</h3>
                <p>{booking.room_name}</p>
                <p>{formatDate(booking.date)} · {timeRange(booking)}</p>
                <p><span className={cancelled ? 'badge badge-cancelled' : 'badge badge-booked'}>{cancelled ? 'Đã hủy' : 'Đã đặt'}</span></p>
                {!cancelled && <button type="button" className="button-outline" onClick={() => setPending(booking)}>Hủy lịch</button>}
              </li>
            );
          })}
        </ul>
      )}
      <dialog ref={dialog} className="confirm" onClose={() => setPending(null)}>
        {pending && (
          <>
            <p>Bạn có chắc muốn hủy lịch "{pending.title}" ({pending.room_name}, {formatDate(pending.date)} · {timeRange(pending)})?</p>
            <div className="confirm-actions">
              <button type="button" className="button-outline" onClick={() => setPending(null)}>Không</button>
              <button type="button" className="button-primary" onClick={cancel}>Đồng ý hủy</button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
