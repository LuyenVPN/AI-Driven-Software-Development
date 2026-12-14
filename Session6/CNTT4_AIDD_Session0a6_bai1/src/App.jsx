import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import RoomsPage from './RoomsPage.jsx';
import {today} from './format.js';

const screens = [
  {hash: '#/dat-phong', label: 'Đặt phòng'},
  {hash: '#/phong-hop', label: 'Phòng họp'},
  {hash: '#/lich-cua-toi', label: 'Lịch của tôi'},
];

const currentHash = () => (screens.some((screen) => screen.hash === window.location.hash) ? window.location.hash : screens[0].hash);

export default function App() {
  const [hash, setHash] = useState(currentHash);
  const [roomsDate, setRoomsDate] = useState(today);
  const [preset, setPreset] = useState(null);

  useEffect(() => {
    const update = () => setHash(currentHash());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  const bookRoom = (roomId) => {
    setPreset({roomId, date: roomsDate, key: Date.now()});
    window.location.hash = '#/dat-phong';
  };

  return (
    <>
      <header className="topbar">
        <h1 className="brand">Đặt phòng họp</h1>
        <nav>
          {screens.map((screen) => (
            <a key={screen.hash} href={screen.hash} className={screen.hash === hash ? 'active' : undefined}
              aria-current={screen.hash === hash ? 'page' : undefined}
              onClick={() => screen.hash === '#/dat-phong' && setPreset(null)}>
              {screen.label}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {hash === '#/dat-phong' && (
          <section>
            <h2>Đặt phòng</h2>
            <BookingForm key={preset?.key ?? 'new'} initialRoomId={preset?.roomId} initialDate={preset?.date} />
          </section>
        )}
        {hash === '#/phong-hop' && <RoomsPage date={roomsDate} onDateChange={setRoomsDate} onBook={bookRoom} />}
        {hash === '#/lich-cua-toi' && <MyBookingsPage />}
      </main>
    </>
  );
}
