export default function LoadingState({
  label = 'Đang tải dữ liệu...',
  layout = 'block',
  className = '',
  ...props
}) {
  const layoutClassName = layout === 'inline'
    ? 'inline-flex min-h-0 justify-start p-0 text-ui-caption'
    : 'flex min-h-24 w-full justify-center p-6 text-ui-body';

  return (
    <div
      {...props}
      className={`${layoutClassName} items-center gap-3 text-ink-muted ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        className={`${layout === 'inline' ? 'size-4' : 'size-5'} animate-spin rounded-full border-2 border-brand border-r-transparent`}
      />
      <span>{label}</span>
    </div>
  );
}
