import { useId } from 'react';
import Field from './Field';

const baseControlClassName = 'min-h-11 w-full rounded-md border bg-surface px-3 py-2 text-ui-body text-ink outline-none transition-colors placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:bg-page disabled:text-ink-muted';

export default function Input({
  id,
  label,
  hint,
  error,
  className = '',
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const describedBy = [
    ariaDescribedBy,
    hint && `${inputId}-hint`,
    error && `${inputId}-error`,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <Field id={inputId} label={label} hint={hint} error={error}>
      <input
        {...props}
        id={inputId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : ariaInvalid}
        className={`${baseControlClassName} ${error ? 'border-danger focus-visible:border-danger' : 'border-line focus-visible:border-brand'} ${className}`.trim()}
      />
    </Field>
  );
}
