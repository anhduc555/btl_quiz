const statusStyles = {
  exam: {
    draft: 'bg-warning-soft text-warning',
    published: 'bg-success-soft text-success',
  },
  submission: {
    in_progress: 'bg-warning-soft text-warning',
    submitted: 'bg-success-soft text-success',
  },
  difficulty: {
    easy: 'bg-success-soft text-success',
    medium: 'bg-warning-soft text-warning',
    hard: 'bg-danger-soft text-danger',
  },
};

const badgeLabels = {
  draft: 'Bản nháp',
  published: 'Đã xuất bản',
  in_progress: 'Đang làm',
  submitted: 'Đã nộp',
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
};

/** Badge chỉ ánh xạ các trạng thái đã có trong contract. */
export default function Badge({
  kind = 'neutral',
  status,
  children,
  className = '',
  ...props
}) {
  const knownStatus = status && statusStyles[kind]?.[status] ? status : null;
  const appearance = knownStatus ? statusStyles[kind][knownStatus] : 'bg-page text-ink-muted';
  const label = children ?? (knownStatus ? badgeLabels[knownStatus] : status ? 'Trạng thái khác' : 'Trung tính');

  return (
    <span
      {...props}
      className={`inline-flex items-center rounded-pill px-2.5 py-1 text-ui-label font-semibold ${appearance} ${className}`.trim()}
      data-kind={kind}
      data-status={status}
    >
      {label}
    </span>
  );
}
