import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';
import {CURRENT_USER} from './format.js';

const empty = {roomId: '1', owner: CURRENT_USER, title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    ...empty,
    ...(initialRoomId && {roomId: String(initialRoomId)}),
    ...(initialDate && {date: initialDate}),
  });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('/api/bookings', {method: 'POST', body: JSON.stringify(form)});
      const result = await response.json();
      setMessage(response.ok ? {ok: true, text: 'Đã đặt phòng'} : {ok: false, text: result.error});
    } catch {
      setMessage({ok: false, text: 'Không kết nối được máy chủ, vui lòng thử lại'});
    }
  };

  return (
    <form className="card booking-form" onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input required {...field('title')} /></label>
      <label>Ngày <DateField required value={form.date} onChange={(date) => setForm((current) => ({...current, date}))} /></label>
      <label>Từ <input type="time" required {...field('startTime')} /></label>
      <label>Đến <input type="time" required {...field('endTime')} /></label>
      <button className="button-primary">Đặt phòng</button>
      {message && <p className={message.ok ? 'notice notice-ok' : 'notice notice-error'} role="status">{message.text}</p>}
    </form>
  );
}
