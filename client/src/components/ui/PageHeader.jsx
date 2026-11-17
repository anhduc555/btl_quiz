/** Tiêu đề trang có nhãn nhỏ, mô tả và vùng hành động tùy chọn. */
export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className = '',
  ...props
}) {
  return (
    <header
      {...props}
      className={`mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-start md:justify-between ${className}`.trim()}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-ui-label font-bold uppercase tracking-[0.12em] text-brand">
            {eyebrow}
          </p>
        )}
        <h1 className="break-words text-ui-page-title font-bold text-ink [overflow-wrap:anywhere]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-3xl text-ui-body text-ink-muted [overflow-wrap:anywhere]">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 md:pt-1">
          {actions}
        </div>
      )}
    </header>
  );
}
