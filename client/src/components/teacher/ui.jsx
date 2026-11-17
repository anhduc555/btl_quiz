import { styles } from './styles';

export function PageHeader({ eyebrow = 'Khu vực giảng viên', title, description, actions }) {
  return (
    <header className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
      <div className='min-w-0'>
        {eyebrow && (
          <p className='mb-1 text-xs font-semibold uppercase tracking-wider text-[#951e34]'>
            {eyebrow}
          </p>
        )}
        <h1 className='m-0 text-2xl font-bold tracking-tight text-[#202127] sm:text-3xl'>
          {title}
        </h1>
        {description && <p className={`mt-2 ${styles.muted}`}>{description}</p>}
      </div>
      {actions && <div className='flex flex-wrap gap-2'>{actions}</div>}
    </header>
  );
}

const noticeTones = {
  error: 'border-[#e3b4bc] bg-[#fbeff1] text-[#7d182b]',
  success: 'border-[#b7d9bf] bg-[#eef7f0] text-[#245c35]',
  warning: 'border-[#e6d28a] bg-[#fdf6dc] text-[#6b5314]',
};

export function Notice({ tone = 'error', children, actionLabel, onAction, onDismiss }) {
  return (
    <div
      className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${noticeTones[tone]}`}
      role={tone === 'success' ? 'status' : 'alert'}
    >
      <span className='min-w-0 break-words'>{children}</span>
      <span className='flex gap-3'>
        {onAction && (
          <button className='font-semibold underline' type='button' onClick={onAction}>
            {actionLabel || 'Thử lại'}
          </button>
        )}
        {onDismiss && (
          <button className='font-semibold underline' type='button' onClick={onDismiss}>
            Đóng
          </button>
        )}
      </span>
    </div>
  );
}

export function StateBox({ children, role }) {
  return (
    <p className='px-6 py-10 text-center text-sm text-[#5b5c63]' role={role}>
      {children}
    </p>
  );
}

const badgeTones = {
  published: 'bg-[#e3f1e6] text-[#245c35]',
  draft: 'bg-[#fdf3cf] text-[#6b5314]',
  teacher: 'bg-[#f6e4e8] text-[#7d182b]',
  student: 'bg-[#e8e8e6] text-[#3a3b42]',
  easy: 'bg-[#e3f1e6] text-[#245c35]',
  medium: 'bg-[#fdf3cf] text-[#6b5314]',
  hard: 'bg-[#f6e4e8] text-[#7d182b]',
  neutral: 'bg-[#e8e8e6] text-[#3a3b42]',
};

export function Badge({ tone = 'neutral', children }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeTones[tone] || badgeTones.neutral}`}>
      {children}
    </span>
  );
}
