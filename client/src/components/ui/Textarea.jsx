import { useId } from 'react';
import Field from './Field';

const baseControlClassName = 'min-h-28 w-full resize-y rounded-md bg-surface px-3 py-2 text-ui-body text-ink placeholder:text-ink-muted disabled:cursor-not-allowed disabled:bg-page disabled:text-ink-muted';

export default function Textarea({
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
  const textareaId = id || generatedId;
  const describedBy = [
    ariaDescribedBy,
    hint && `${textareaId}-hint`,
    error && `${textareaId}-error`,
  ].filter(Boolean).join(' ') || undefined;

  return (
    <Field id={textareaId} label={label} hint={hint} error={error}>
      <textarea
        {...props}
        id={textareaId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : ariaInvalid}
        className={`${baseControlClassName} ${error ? 'border-danger' : 'border-line'} ${className}`.trim()}
      />
    </Field>
  );
}
