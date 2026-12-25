import { useId, useState, type ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { useShowErrors } from './ShowErrors';

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'email' | 'tel' | 'url' | 'number';
  placeholder?: string;
  hint?: string;
  textarea?: boolean;
  rows?: number;
  maxLength?: number;
  options?: readonly string[];
  validate?: (v: string) => string | null;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'url' | 'numeric';
  required?: boolean;
  wide?: boolean;
  counter?: ReactNode;
  mask?: (v: string) => string;
}

export default function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
  textarea,
  rows = 4,
  maxLength,
  options,
  validate,
  autoComplete,
  inputMode,
  required,
  wide,
  counter,
  mask,
}: Props) {
  const id = useId();
  const { t } = useLang();
  const showAll = useShowErrors();
  const [touched, setTouched] = useState(false);
  const visible = touched || showAll;
  const error = !visible ? null : required && !value.trim() ? t.form.required : value.trim() && validate ? validate(value) : null;
  const emit = (v: string) => onChange(mask ? mask(v) : v);
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;

  const common = {
    id,
    className: 'input' + (error ? ' input-invalid' : ''),
    value,
    placeholder,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    onBlur: () => setTouched(true),
    required,
  };

  let control: ReactNode;
  if (textarea) {
    control = <textarea {...common} rows={rows} maxLength={maxLength} onChange={(e) => emit(e.target.value)} />;
  } else if (options) {
    control = (
      <select {...common} onChange={(e) => emit(e.target.value)}>
        <option value="">—</option>
        {value && !options.includes(value) && <option value={value}>{value}</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  } else {
    control = (
      <input
        {...common}
        type={type}
        maxLength={maxLength}
        autoComplete={autoComplete}
        inputMode={inputMode}
        onChange={(e) => emit(e.target.value)}
      />
    );
  }

  return (
    <div className={'field' + (wide ? ' field-wide' : '')}>
      <div className="field-head">
        <label className="field-label" htmlFor={id}>
          {label}
          {required && (
            <span className="req" aria-hidden="true">
              {' *'}
            </span>
          )}
        </label>
        {counter}
      </div>
      {control}
      {error ? (
        <p className="field-error" id={`${id}-err`} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="field-hint" id={`${id}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
