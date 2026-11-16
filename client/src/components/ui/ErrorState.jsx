import Button from './Button';

export default function ErrorState({
  title = 'Không thể tải nội dung',
  message = 'Đã xảy ra lỗi. Vui lòng thử lại.',
  onRetry,
  className = '',
  ...props
}) {
  return (
    <section
      {...props}
      className={`grid justify-items-center gap-3 rounded-md border border-danger bg-danger-soft p-6 text-center ${className}`.trim()}
      role="alert"
    >
      <h2 className="text-ui-title-sm font-semibold text-ink">{title}</h2>
      <p className="text-ui-body text-ink">{message}</p>
      <Button variant="secondary" type="button" onClick={onRetry} disabled={!onRetry}>
        Thử lại
      </Button>
    </section>
  );
}
