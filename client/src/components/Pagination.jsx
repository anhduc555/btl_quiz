export default function Pagination({ page, total, limit, onPageChange }) {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  return (
    <nav
      className='mt-5 flex items-center justify-between gap-3 text-ui-caption'
      aria-label='Phân trang câu hỏi'
    >
      <button
        className='min-h-11 rounded-md border border-line bg-surface px-3 py-2 font-semibold text-ink transition hover:bg-page disabled:cursor-not-allowed disabled:opacity-50'
        type='button'
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trang trước
      </button>
      <span className='text-center text-ink-muted' aria-live='polite'>
        Trang {page} / {totalPages}
      </span>
      <button
        className='min-h-11 rounded-md border border-line bg-surface px-3 py-2 font-semibold text-ink transition hover:bg-page disabled:cursor-not-allowed disabled:opacity-50'
        type='button'
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Trang sau
      </button>
    </nav>
  );
}
