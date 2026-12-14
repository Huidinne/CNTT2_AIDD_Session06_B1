import {useCallback, useEffect, useState} from 'react';
import {api} from './api.js';
import {formatDate} from './dates.js';
import ConfirmDialog from './ConfirmDialog.jsx';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    return api('/api/my-bookings')
      .then((data) => {
        setBookings(data);
        setError('');
      })
      .catch((loadError) => setError(loadError.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmCancel = async () => {
    const booking = pending;
    setPending(null);
    setCancelling(true);
    try {
      await api(`/api/bookings/${booking.id}/cancel`, {method: 'POST'});
      await load();
    } catch (cancelError) {
      setError(cancelError.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section>
      <h1>Lịch của tôi</h1>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {!error && bookings === null && <p className="muted">Đang tải…</p>}
      {bookings && bookings.length === 0 && <p className="muted">Bạn chưa có lịch đặt phòng nào.</p>}
      {bookings && bookings.length > 0 && (
        <ul className="card-grid">
          {bookings.map((booking) => {
            const cancelled = booking.status === 'cancelled';
            return (
              <li key={booking.id} className="card">
                <h2 className="card__title">{booking.title}</h2>
                <p>{booking.roomName}</p>
                <p>{formatDate(booking.date)} · {booking.startTime}–{booking.endTime}</p>
                <p><span className={`badge ${cancelled ? 'badge--cancelled' : 'badge--booked'}`}>{cancelled ? 'Đã hủy' : 'Đã đặt'}</span></p>
                {!cancelled && (
                  <button type="button" className="button button--outline" disabled={cancelling} onClick={() => setPending(booking)}>
                    Hủy lịch
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={pending !== null}
        title="Hủy lịch đặt phòng?"
        message={pending ? `Bạn có chắc muốn hủy lịch "${pending.title}" ngày ${formatDate(pending.date)}, ${pending.startTime}–${pending.endTime}?` : ''}
        confirmLabel="Đồng ý hủy"
        cancelLabel="Không"
        onConfirm={confirmCancel}
        onCancel={() => setPending(null)}
      />
    </section>
  );
}
