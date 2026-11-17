import Button from './Button';

export default function ErrorState({
  title = 'Không thể tải nội dung',
  message = 'Đã xảy ra lỗi. Vui lòng thử lại.',
  onRetry,
  layout = 'block',
  className = '',
  ...props
}) {
  const layoutClassName = layout === 'inline'
    ? 'flex flex-wrap items-center justify-start gap-2 border-0 bg-transparent p-0 text-left'
    : 'grid justify-items-center gap-3 rounded-md border border-danger bg-danger-soft p-6 text-center';

  return (
    <section
      {...props}
      className={`${layoutClassName} ${className}`.trim()}
      role="alert"
    >
      {title && (
        <h2 className={`${layout === 'inline' ? 'text-ui-caption' : 'text-ui-title-sm'} font-semibold text-ink`}>
          {title}
        </h2>
      )}
      <p className={`${layout === 'inline' ? 'text-ui-caption' : 'text-ui-body'} text-ink`}>
        {message}
      </p>
      {onRetry && (
        <Button
          variant="secondary"
          size={layout === 'inline' ? 'sm' : 'md'}
          type="button"
          onClick={onRetry}
        >
          Thử lại
        </Button>
      )}
    </section>
  );
}
