import {useRef} from 'react';
import {formatDateVN} from './date.js';

export default function DateField({value, onChange, prefix = '', className = '', ariaLabel = 'Chọn ngày'}) {
  const inputRef = useRef(null);

  const openPicker = () => {
    try {
      inputRef.current?.showPicker?.();
    } catch {
      // Fallback: native input click handles focus
    }
  };

  return (
    <div className={`date-field ${className}`} onClick={openPicker}>
      <span className="date-field-display">
        {prefix}
        {formatDateVN(value)}
      </span>
      <input
        ref={inputRef}
        type="date"
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="date-field-input"
      />
    </div>
  );
}
