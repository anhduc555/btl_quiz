export default function EmptyState({
  title = 'Chưa có dữ liệu',
  message = 'Nội dung sẽ xuất hiện ở đây khi có dữ liệu.',
  action,
  className = '',
  ...props
}) {
  return (
    <section
      {...props}
      className={`grid justify-items-center gap-2 rounded-md border border-line-soft bg-surface p-6 text-center ${className}`.trim()}
      role="status"
    >
      <h2 className="text-ui-title-sm font-semibold text-ink">{title}</h2>
      <p className="text-ui-body text-ink-muted">{message}</p>
      {action && <div className="mt-2">{action}</div>}
    </section>
  );
}
