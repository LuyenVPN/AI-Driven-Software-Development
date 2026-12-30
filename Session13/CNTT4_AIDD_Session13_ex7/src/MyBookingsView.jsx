import {useCallback, useEffect, useMemo, useState} from 'react';
import {formatDateVN} from './date.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [statusFilter, setStatusFilter] = useState('all');

  const visibleBookings = useMemo(
    () => bookings.filter((booking) => statusFilter === 'all' || booking.status === statusFilter),
    [bookings, statusFilter],
  );

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      if (!response.ok) throw new Error('Không tải được lịch của tôi');
      const data = await response.json();
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async (scope = 'single') => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({scope}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể hủy lịch');
      const cancelledIds = new Set(
        Array.isArray(result.cancelledIds) ? result.cancelledIds : [confirmTarget.id],
      );
      setBookings((prev) =>
        prev.map((item) => (cancelledIds.has(item.id) ? {...item, status: 'cancelled'} : item)),
      );
      setConfirmTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="feedback error">{error}</p>}

      <div className="filter-bar">
        <select
          className="form-control"
          aria-label="Lọc theo trạng thái"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">Tất cả</option>
          <option value="booked">Đã đặt</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      {loading ? (
        <p className="muted-text">Đang tải lịch đặt...</p>
      ) : bookings.length === 0 ? (
        <p className="muted-text">Chưa có lịch đặt nào.</p>
      ) : (
        <div className="card-grid">
          {visibleBookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="status-row">
                  <span className={`status-badge ${isBooked ? 'booked' : 'cancelled'}`}>
                    {isBooked ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                  {booking.seriesId && <span className="series-badge">Lặp hằng tuần</span>}
                </div>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={() => setConfirmTarget(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" role="presentation" onClick={() => !cancelling && setConfirmTarget(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc muốn hủy lịch &ldquo;{confirmTarget.title}&rdquo; tại {confirmTarget.roomName} vào{' '}
              {formatDateVN(confirmTarget.date)} ({confirmTarget.startTime}–{confirmTarget.endTime})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Quay lại
              </button>
              {confirmTarget.seriesId ? (
                <>
                  <button
                    type="button"
                    className="btn-cancel"
                    disabled={cancelling}
                    onClick={() => handleConfirmCancel('single')}
                  >
                    {cancelling ? 'Đang hủy...' : 'Chỉ hủy buổi này'}
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={cancelling}
                    onClick={() => handleConfirmCancel('following')}
                  >
                    {cancelling ? 'Đang hủy...' : 'Hủy các buổi còn lại'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={cancelling}
                  onClick={() => handleConfirmCancel('single')}
                >
                  {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
