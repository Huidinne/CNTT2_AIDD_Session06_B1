import {useEffect, useId, useState} from 'react';
import {addDays, formatDate, parseDisplayDate} from './dates.js';

// Ô nhập ngày dạng ngày/tháng/năm. Không dùng <input type="date"> vì trình duyệt
// hiển thị nó theo ngôn ngữ của máy (ví dụ 12/14/2026 với English US).
export default function DateInput({label, value, onChange}) {
  const id = useId();
  const [text, setText] = useState(formatDate(value));
  const invalid = parseDisplayDate(text) === null;

  useEffect(() => {
    setText(formatDate(value));
  }, [value]);

  const handleChange = (event) => {
    setText(event.target.value);
    const iso = parseDisplayDate(event.target.value);
    if (iso) onChange(iso);
  };

  return (
    <div className="date-input">
      <label htmlFor={id}>{label}</label>
      <div className="date-input__row">
        <button type="button" className="icon-button" aria-label="Ngày trước" onClick={() => onChange(addDays(value, -1))}>‹</button>
        <input
          id={id}
          inputMode="numeric"
          placeholder="ngày/tháng/năm"
          value={text}
          onChange={handleChange}
          onBlur={() => setText(formatDate(value))}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-hint` : undefined}
        />
        <button type="button" className="icon-button" aria-label="Ngày sau" onClick={() => onChange(addDays(value, 1))}>›</button>
      </div>
      {invalid && <p id={`${id}-hint`} className="hint">Nhập ngày dạng ngày/tháng/năm, ví dụ 14/12/2026.</p>}
    </div>
  );
}
