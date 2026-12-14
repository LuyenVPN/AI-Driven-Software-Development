import {useEffect, useState} from 'react';
import {formatDate, parseDate} from './format.js';

// Ô nhập ngày dạng ngày/tháng/năm. <input type="date"> hiển thị theo ngôn ngữ trình duyệt
// (có thể ra 12/14/2026), nên dùng ô chữ để luôn thấy 14/12/2026.
const INVALID_MESSAGE = 'Ngày phải có dạng ngày/tháng/năm, ví dụ 14/12/2026';

// Ngày sai thì báo ngay dưới ô (không âm thầm giữ ngày cũ).
export default function DateField({value, onChange, ...props}) {
  const [text, setText] = useState(formatDate(value));

  useEffect(() => {
    setText((current) => (parseDate(current) === value ? current : formatDate(value)));
  }, [value]);

  const invalid = parseDate(text) === null;

  const change = (event) => {
    const next = event.target.value;
    setText(next);
    const iso = parseDate(next);
    event.target.setCustomValidity(iso ? '' : INVALID_MESSAGE);
    if (iso) onChange(iso);
  };

  return (
    <>
      <input {...props} type="text" inputMode="numeric" placeholder="dd/mm/yyyy" value={text} onChange={change} aria-invalid={invalid} />
      {invalid && <span className="field-error" role="alert">{INVALID_MESSAGE}</span>}
    </>
  );
}
