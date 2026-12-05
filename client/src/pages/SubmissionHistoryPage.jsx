import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const formatDateTime = (value) =>
  value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

const outlineLinkClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export default function SubmissionHistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    api.get('/submissions/my')
      .then(({ data }) => {
        if (active) {
          setItems(Array.isArray(data.items) ? data.items : []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được lịch sử làm bài.');
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [reloadKey]);

  const handleDelete = async (item) => {
    if (!window.confirm('Xóa bài làm này khỏi lịch sử? Bạn vẫn không thể làm lại đề này.')) return;
    setDeletingId(item._id);
    setError('');
    try {
      await api.delete(`/submissions/${item._id}`);
      setItems((list) => list.filter((submission) => submission._id !== item._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Không xóa được bài làm.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực học sinh'
        title='Lịch sử làm bài'
        description='Xem kết quả đã nộp hoặc tiếp tục phiên làm bài còn dang dở.'
        actions={<Link to='/exams' className={outlineLinkClass}>Danh sách đề thi</Link>}
      />

      {error && <ErrorState message={error} onRetry={items.length === 0 ? () => { setLoading(true); setReloadKey((key) => key + 1); } : undefined} />}
      {loading ? <LoadingState label='Đang tải lịch sử làm bài…' /> : !error && items.length === 0 ? (
        <EmptyState
          title='Chưa có bài làm'
          message='Các bài thi bạn đã bắt đầu sẽ xuất hiện ở đây.'
          action={<Link to='/exams' className={outlineLinkClass}>Khám phá đề thi</Link>}
        />
      ) : !loading && items.length > 0 ? (
        <div className='space-y-4'>
          {items.map((item) => {
            const submitted = item.status === 'submitted';
            return (
              <article key={item._id} className='flex flex-wrap items-center justify-between gap-4 rounded-md border border-line-soft bg-surface p-5 shadow-card'>
                <div className='min-w-0 space-y-2'>
                  <div className='flex flex-wrap items-center gap-3'>
                    <h2 className='break-words text-ui-title-sm font-semibold text-ink'>{item.exam?.title || 'Đề đã bị xóa'}</h2>
                    <Badge kind='submission' status={item.status} />
                  </div>
                  <p className='text-ui-caption text-ink-muted'>
                    {item.exam?.subject && <><span className='font-medium text-brand'>{item.exam.subject}</span> · </>}
                    {formatDateTime(item.submittedAt || item.startedAt)}
                  </p>
                  <p className='text-ui-caption text-ink'>
                    {submitted
                      ? <>Điểm: <strong>{item.score}/10</strong> · Đúng {item.correctCount}/{item.total} câu</>
                      : 'Phiên làm bài chưa hoàn tất'}
                  </p>
                </div>

                <div className='flex flex-wrap items-center gap-2'>
                  {submitted && (
                    <Link to={`/submissions/${item._id}`} className={outlineLinkClass}>Xem kết quả</Link>
                  )}
                  {!submitted && item.exam?._id && (
                    <Link to={`/exams/${item.exam._id}/take`} className='inline-flex min-h-11 items-center justify-center rounded-md border border-brand bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'>
                      Tiếp tục làm
                    </Link>
                  )}
                  {submitted && (
                    <Button
                      variant='danger'
                      size='sm'
                      disabled={deletingId === item._id}
                      onClick={() => handleDelete(item)}
                    >
                      {deletingId === item._id ? 'Đang xóa…' : 'Xóa khỏi lịch sử'}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
