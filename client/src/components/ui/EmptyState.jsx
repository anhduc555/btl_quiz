export default function EmptyState({
  title = 'Chưa có dữ liệu',
  message = 'Nội dung sẽ xuất hiện ở đây khi có dữ liệu.',
  action,
  layout = 'block',
  className = '',
  ...props
}) {
  const layoutClassName = layout === 'inline'
    ? 'flex flex-wrap items-center gap-x-3 gap-y-2 border-0 bg-transparent p-0 text-left'
    : 'grid justify-items-center gap-2 rounded-md border border-line-soft bg-surface p-6 text-center';

  return (
    <section
      {...props}
      className={`${layoutClassName} ${className}`.trim()}
      role="status"
    >
      {title && (
        <h2 className={`${layout === 'inline' ? 'text-ui-caption' : 'text-ui-title-sm'} font-semibold text-ink`}>
          {title}
        </h2>
      )}
      <p className={`${layout === 'inline' ? 'text-ui-caption' : 'text-ui-body'} text-ink-muted`}>
        {message}
      </p>
      {action && <div className={layout === 'inline' ? '' : 'mt-2'}>{action}</div>}
    </section>
  );
}
