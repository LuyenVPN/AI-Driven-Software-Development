import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';
import {formatDateVN} from './date.js';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2027-03-17', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    ...empty,
    ...(initialRoomId ? {roomId: initialRoomId} : {}),
    ...(initialDate ? {date: initialDate} : {}),
  });
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [weeks, setWeeks] = useState(4);
  const [conflictModal, setConflictModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms);
  }, []);

  useEffect(() => {
    if (initialRoomId || initialDate) {
      setForm((prev) => ({
        ...prev,
        ...(initialRoomId ? {roomId: initialRoomId} : {}),
        ...(initialDate ? {date: initialDate} : {}),
      }));
      setRepeatWeekly(false);
      setWeeks(4);
      setConflictModal(null);
      setMessage('');
      setIsError(false);
    }
  }, [initialRoomId, initialDate]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const validateForm = () => {
    if (!form.title.trim()) return 'Vui lòng nhập nội dung cuộc họp';
    if (!form.date || !form.startTime || !form.endTime) return 'Thông tin chưa hợp lệ';
    if (form.endTime <= form.startTime) return 'Giờ kết thúc phải sau giờ bắt đầu';
    if (repeatWeekly) {
      const parsedWeeks = Number(weeks);
      if (!Number.isInteger(parsedWeeks) || parsedWeeks < 2 || parsedWeeks > 12) {
        return 'Số tuần lặp phải là số nguyên từ 2 đến 12';
      }
    }
    return '';
  };

  const sendBookingRequest = async (skipConflicts = false) => {
    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        ...(repeatWeekly
          ? {repeatWeekly: true, weeks: Number(weeks), skipConflicts}
          : {}),
      };
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.status === 409 && result.partialConflict) {
        setConflictModal({
          conflictDates: result.conflictDates || [],
          availableDates: result.availableDates || [],
        });
        return;
      }

      setConflictModal(null);
      if (!response.ok) {
        setIsError(true);
        setMessage(result.error || 'Không thể đặt phòng');
        return;
      }

      setIsError(false);
      setMessage(
        repeatWeekly
          ? `Đã đặt ${result.createdCount} buổi hằng tuần`
          : 'Đã đặt phòng',
      );
    } catch {
      setConflictModal(null);
      setIsError(true);
      setMessage('Có lỗi xảy ra khi đặt phòng');
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setIsError(true);
      setMessage(validationError);
      return;
    }
    await sendBookingRequest(false);
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <form className="booking-form card" onSubmit={submit}>
        <label className="form-label">
          <span>Phòng</span>
          <select className="form-control" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        <label className="form-label">
          <span>Nội dung</span>
          <input className="form-control" {...field('title')} placeholder="Nhập nội dung cuộc họp" />
        </label>
        <div className="form-label">
          <span>Ngày</span>
          <DateField
            value={form.date}
            onChange={(nextDate) => setForm({...form, date: nextDate})}
            className="form-control date-control"
            ariaLabel="Ngày đặt phòng"
          />
        </div>
        <div className="time-row">
          <label className="form-label">
            <span>Từ</span>
            <input className="form-control" type="time" {...field('startTime')} />
          </label>
          <label className="form-label">
            <span>Đến</span>
            <input className="form-control" type="time" {...field('endTime')} />
          </label>
        </div>
        <div className="repeat-block">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={repeatWeekly}
              onChange={(event) => {
                setRepeatWeekly(event.target.checked);
                setMessage('');
                setIsError(false);
              }}
            />
            <span>Lặp hằng tuần</span>
          </label>
          {repeatWeekly && (
            <label className="form-label repeat-weeks">
              <span>Số tuần lặp (2–12)</span>
              <input
                className="form-control"
                type="number"
                min={2}
                max={12}
                step={1}
                value={weeks}
                onChange={(event) => setWeeks(event.target.value)}
              />
            </label>
          )}
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Đang đặt...' : 'Đặt phòng'}
          </button>
        </div>
        {message && <p className={`feedback ${isError ? 'error' : 'success'}`}>{message}</p>}
      </form>

      {conflictModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => !submitting && setConflictModal(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="conflict-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="conflict-dialog-title" className="modal-title">
              Trùng lịch một số tuần
            </h2>
            <p className="modal-body">
              Các ngày sau đã có lịch đặt trong khung giờ {form.startTime}–{form.endTime}:
            </p>
            <ul className="conflict-list">
              {conflictModal.conflictDates.map((date) => (
                <li key={date}>{formatDateVN(date)}</li>
              ))}
            </ul>
            <p className="modal-body">
              Còn {conflictModal.availableDates.length} tuần trống. Bạn có muốn đặt các tuần còn trống không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={submitting}
                onClick={() => setConflictModal(null)}
              >
                Hủy thao tác
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={submitting}
                onClick={() => sendBookingRequest(true)}
              >
                {submitting ? 'Đang đặt...' : 'Đặt các tuần còn trống'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
