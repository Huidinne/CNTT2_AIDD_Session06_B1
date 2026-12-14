import {createServer} from 'node:http';
import {db} from './db.js';

// Chưa có đăng nhập: người dùng duy nhất là Nam (AGENTS.md mục 10).
const CURRENT_USER = 'Nam';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const isValidDate = (value) => {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const handle = async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (url.pathname === '/api/rooms') {
    if (request.method !== 'GET') return send(response, 405, {error: 'Không được phép thay đổi danh sách phòng'});
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
  }

  // Lịch còn hiệu lực trong một ngày, dùng cho màn "Phòng họp". Lịch đã hủy không giữ chỗ.
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const date = url.searchParams.get('date');
    if (!isValidDate(date)) return send(response, 400, {error: 'Ngày không hợp lệ'});
    const bookings = db
      .prepare(`SELECT id, room_id AS roomId, date, start_time AS startTime, end_time AS endTime
                FROM bookings WHERE date = ? AND status = 'booked' ORDER BY start_time`)
      .all(date);
    return send(response, 200, bookings);
  }

  if (request.method === 'GET' && url.pathname === '/api/my-bookings') {
    const bookings = db
      .prepare(`SELECT b.id, b.title, b.date, b.start_time AS startTime, b.end_time AS endTime, b.status,
                       r.id AS roomId, r.name AS roomName
                FROM bookings b JOIN rooms r ON r.id = b.room_id
                WHERE b.owner = ? ORDER BY b.date, b.start_time`)
      .all(CURRENT_USER);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    const body = await readJson(request);
    if (!body) return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    const {roomId, title, date, startTime, endTime} = body;
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    if (!roomId || !cleanTitle || !isValidDate(date) || !TIME_PATTERN.test(startTime ?? '') || !TIME_PATTERN.test(endTime ?? '')) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    if (endTime <= startTime) return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'});
    if (!db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)) {
      return send(response, 400, {error: 'Phòng không tồn tại'});
    }
    const clash = db
      .prepare(`SELECT id FROM bookings
                WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?`)
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, CURRENT_USER, cleanTitle, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }

  // Hủy lịch = đổi trạng thái, không xóa dòng (AGENTS.md mục 7).
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'POST' && cancelMatch) {
    const booking = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(Number(cancelMatch[1]));
    if (!booking || booking.owner !== CURRENT_USER) return send(response, 404, {error: 'Không tìm thấy lịch'});
    if (booking.status === 'cancelled') return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
    db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(booking.id);
    return send(response, 200, {ok: true});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
};

createServer((request, response) => {
  handle(request, response).catch((error) => {
    console.error(error);
    if (!response.headersSent) send(response, 500, {error: 'Máy chủ gặp lỗi, vui lòng thử lại'});
  });
}).listen(5191, () => console.log('API: http://localhost:5191'));
