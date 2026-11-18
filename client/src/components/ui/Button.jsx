const variants = {
  primary: 'border border-brand bg-brand text-surface hover:border-brand-hover hover:bg-brand-hover active:border-brand-active active:bg-brand-active',
  secondary: 'border border-line bg-surface text-ink hover:bg-page active:bg-line-soft',
  danger: 'border border-danger bg-danger text-surface hover:bg-danger/90 active:bg-danger/80',
  ghost: 'border border-transparent bg-transparent text-brand hover:bg-brand-soft active:bg-brand-soft',
};

const sizes = {
  sm: 'min-h-11 px-3 py-2 text-ui-caption',
  md: 'min-h-11 px-4 py-2.5 text-ui-body',
  lg: 'min-h-12 px-5 py-3 text-ui-body',
};

/** Nút dùng chung; giữ nguyên thuộc tính chuẩn như type, disabled, onClick và aria-*. */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText = 'Đang xử lý...',
  disabled = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const buttonVariant = variants[variant] || variants.primary;
  const buttonSize = sizes[size] || sizes.md;

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:cursor-not-allowed disabled:border-line-soft disabled:bg-line-soft disabled:text-ink-muted disabled:shadow-none ${buttonVariant} ${buttonSize} ${className}`.trim()}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      <span aria-live={loading ? 'polite' : undefined}>
        {loading ? loadingText : children}
      </span>
    </button>
  );
}
