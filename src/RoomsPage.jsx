import {useEffect, useState} from 'react';
import {api} from './api.js';
import {todayIso} from './dates.js';
import DateInput from './DateInput.jsx';

export default function RoomsPage({onBook}) {
  const [date, setDate] = useState(todayIso());
  const [rooms, setRooms] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setError('');
    Promise.all([api('/api/rooms'), api(`/api/bookings?date=${date}`)])
      .then(([roomData, bookingData]) => {
        if (ignore) return;
        setRooms(roomData);
        setBookings(bookingData);
      })
      .catch((loadError) => !ignore && setError(loadError.message));
    return () => {
      ignore = true;
    };
  }, [date]);

  return (
    <section>
      <h1>Phòng họp</h1>
      <div className="toolbar">
        <DateInput label="Ngày" value={date} onChange={setDate} />
      </div>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {!error && rooms === null && <p className="muted">Đang tải…</p>}
      {!error && rooms && (
        <ul className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => booking.roomId === room.id);
            return (
              <li key={room.id} className="card">
                <h2 className="card__title">{room.name}</h2>
                <p>Sức chứa: {room.capacity} người</p>
                {roomBookings.length === 0 ? (
                  <p>Còn trống cả ngày</p>
                ) : (
                  <ul className="slot-list">
                    {roomBookings.map((booking) => (
                      <li key={booking.id}>{booking.startTime}–{booking.endTime} đã đặt</li>
                    ))}
                  </ul>
                )}
                <button type="button" className="button button--primary" onClick={() => onBook(room.id, date)}>Đặt phòng này</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
