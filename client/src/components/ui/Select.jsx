import { useId } from 'react';
import Field from './Field';

const baseControlClassName = 'min-h-11 w-full rounded-md bg-surface px-3 py-2 text-ui-body text-ink disabled:cursor-not-allowed disabled:bg-page disabled:text-ink-muted';

export default function Select({
  id,
  label,
  hint,
  error,
  className = '',
  children,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const describedBy = [
    ariaDescribedBy,
    hint && `${selectId}-hint`,
    error && `${selectId}-error`,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <Field id={selectId} label={label} hint={hint} error={error}>
      <select
        {...props}
        id={selectId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : ariaInvalid}
        className={`${baseControlClassName} ${error ? 'border-danger' : 'border-line'} ${className}`.trim()}
      >
        {children}
      </select>
    </Field>
  );
}
