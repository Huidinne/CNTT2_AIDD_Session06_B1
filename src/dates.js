// API và CSDL dùng YYYY-MM-DD; người dùng thấy DD/MM/YYYY (AGENTS.md mục 3).
// Tự định dạng, không dùng toLocaleDateString để không phụ thuộc ngôn ngữ trình duyệt.

const pad = (number) => String(number).padStart(2, '0');

export function toIso(year, month, day) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function todayIso() {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function formatDate(iso) {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

// "14/12/2026" hoặc "4/1/2026" -> "2026-12-14"; trả về null nếu không phải ngày có thật.
export function parseDisplayDate(text) {
  const match = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return toIso(year, month, day);
}

export function addDays(iso, amount) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day + amount);
  return toIso(date.getFullYear(), date.getMonth() + 1, date.getDate());
}
