import {useEffect, useState} from 'react';
import {api} from './api.js';
import {todayIso} from './dates.js';
import DateInput from './DateInput.jsx';

// Chọn giờ bằng danh sách 15 phút một để luôn hiện dạng 24 giờ (09:00), không phụ thuộc trình duyệt.
const TIMES = [];
for (let minutes = 7 * 60; minutes <= 21 * 60; minutes += 15) {
  TIMES.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`);
}

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({
    roomId: initialRoomId ? String(initialRoomId) : '',
    title: '',
    date: initialDate || todayIso(),
    startTime: '09:00',
    endTime: '10:00',
  });
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api('/api/rooms')
      .then((data) => {
        setRooms(data);
        setForm((current) => (current.roomId || !data.length ? current : {...current, roomId: String(data[0].id)}));
      })
      .catch((error) => setLoadError(error.message));
  }, []);

  const update = (name, value) => setForm((current) => ({...current, [name]: value}));
  const field = (name) => ({value: form[name], onChange: (event) => update(name, event.target.value)});

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return setStatus({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
    if (form.endTime <= form.startTime) return setStatus({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
    setSubmitting(true);
    try {
      await api('/api/bookings', {method: 'POST', body: {...form, roomId: Number(form.roomId)}});
      setStatus({type: 'success', text: 'Đặt phòng thành công'});
      setForm((current) => ({...current, title: ''}));
    } catch (error) {
      setStatus({type: 'error', text: error.message});
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) return <p className="alert alert--error" role="alert">{loadError}</p>;

  return (
    <form className="card form" onSubmit={submit}>
      <label>Phòng
        <select {...field('roomId')}>
          {rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
        </select>
      </label>
      <label>Nội dung <input {...field('title')} placeholder="Ví dụ: Họp nhóm tuần" /></label>
      <DateInput label="Ngày" value={form.date} onChange={(date) => update('date', date)} />
      <div className="form__times">
        <label>Từ
          <select {...field('startTime')}>{TIMES.map((time) => <option key={time}>{time}</option>)}</select>
        </label>
        <label>Đến
          <select {...field('endTime')}>{TIMES.map((time) => <option key={time}>{time}</option>)}</select>
        </label>
      </div>
      <button className="button button--primary" disabled={submitting || !rooms.length}>Đặt phòng</button>
      {status.text && (
        <p className={`alert alert--${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.text}</p>
      )}
    </form>
  );
}
