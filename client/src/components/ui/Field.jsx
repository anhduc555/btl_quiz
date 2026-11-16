/** Khung nhãn, gợi ý và lỗi dùng chung cho các trường biểu mẫu. */
export default function Field({ id, label, hint, error, children, className = '' }) {
  return (
    <div className={`grid gap-1.5 ${className}`.trim()}>
      {label && (
        <label className="text-ui-caption font-semibold text-ink" htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {hint && (
        <span id={`${id}-hint`} className="text-ui-caption text-ink-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="text-ui-caption text-danger" role="alert">
          Lỗi: {error}
        </span>
      )}
    </div>
  );
}
