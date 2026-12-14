import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';

const VIEWS = [
  {id: 'book', hash: '#/dat-phong', label: 'Đặt phòng'},
  {id: 'rooms', hash: '#/phong-hop', label: 'Phòng họp'},
  {id: 'mine', hash: '#/lich-cua-toi', label: 'Lịch của tôi'},
];

const viewFromHash = () => (VIEWS.find((view) => view.hash === window.location.hash) ?? VIEWS[0]).id;

export default function App() {
  const [view, setView] = useState(viewFromHash);
  // Phòng và ngày chọn sẵn khi bấm "Đặt phòng này"; đổi khóa để form tạo lại với giá trị đó.
  const [booking, setBooking] = useState({roomId: null, date: null, key: 0});

  useEffect(() => {
    const onHashChange = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const go = (id) => {
    window.location.hash = VIEWS.find((item) => item.id === id).hash;
    setView(id);
  };

  const bookRoom = (roomId, date) => {
    setBooking((current) => ({roomId, date, key: current.key + 1}));
    go('book');
  };

  return (
    <>
      <header className="header">
        <span className="brand">Đặt phòng họp</span>
        <nav aria-label="Menu chính">
          <ul className="nav">
            {VIEWS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.hash}
                  className={`nav__link${view === item.id ? ' nav__link--active' : ''}`}
                  aria-current={view === item.id ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    if (item.id === 'book') setBooking((current) => ({roomId: null, date: null, key: current.key + 1}));
                    go(item.id);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="page">
        {view === 'book' && (
          <section>
            <h1>Đặt phòng</h1>
            <BookingForm key={booking.key} initialRoomId={booking.roomId} initialDate={booking.date} />
          </section>
        )}
        {view === 'rooms' && <RoomsPage onBook={bookRoom} />}
        {view === 'mine' && <MyBookingsPage />}
      </main>
    </>
  );
}
