export default function LoadingState({
  label = 'Đang tải dữ liệu...',
  className = '',
  ...props
}) {
  return (
    <div
      {...props}
      className={`flex min-h-24 items-center justify-center gap-3 p-6 text-ui-body text-ink-muted ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-brand border-r-transparent"
      />
      <span>{label}</span>
    </div>
  );
}
