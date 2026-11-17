const pageButton =
  'min-h-10 rounded-lg border border-[#c9c9c6] bg-white px-3 py-2 font-medium text-[#202127] transition hover:bg-[#f0f0ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#951e34] disabled:cursor-not-allowed disabled:opacity-50';

export default function Pagination({ page, total, limit, onPageChange }) {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  return (
    <nav
      className='mt-5 flex items-center justify-between gap-3 text-sm'
      aria-label='Phân trang câu hỏi'
    >
      <button
        className={pageButton}
        type='button'
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trang trước
      </button>
      <span className='text-center text-[#5b5c63]' aria-live='polite'>
        Trang {page} / {totalPages}
      </span>
      <button
        className={pageButton}
        type='button'
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Trang sau
      </button>
    </nav>
  );
}
