import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';
import {timeRange} from './format.js';

export default function RoomsPage({date, onDateChange, onBook}) {
  const [rooms, setRooms] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms)
      .catch(() => setError('Không tải được danh sách phòng'));
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/bookings?date=${date}`).then((response) => response.json())
      .then((list) => active && setBookings(list))
      .catch(() => active && setError('Không tải được lịch đặt phòng'));
    return () => { active = false; };
  }, [date]);

  return (
    <section>
      <h2>Phòng họp</h2>
      <label className="date-filter">Ngày: <DateField value={date} onChange={onDateChange} aria-label="Ngày" /></label>
      {error && <p className="notice notice-error">{error}</p>}
      {rooms === null ? <p>Đang tải…</p> : (
        <ul className="card-grid">
          {rooms.map((room) => {
            const taken = bookings.filter((booking) => booking.room_id === room.id);
            return (
              <li key={room.id} className="card">
                <h3>{room.name}</h3>
                <p>Sức chứa: {room.capacity} người</p>
                {taken.length === 0
                  ? <p>Còn trống cả ngày</p>
                  : taken.map((booking) => <p key={booking.id}>{timeRange(booking)} đã đặt</p>)}
                <button type="button" className="button-primary" onClick={() => onBook(room.id)}>Đặt phòng này</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
