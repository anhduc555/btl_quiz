import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const outlineLinkClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const primaryLinkClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-brand bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export default function StudentExamListPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    api.get('/exams')
      .then(({ data }) => {
        if (!active) return;
        const list = data.items || data || [];
        setExams(list.filter((exam) => exam.status === 'published'));
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không thể tải danh sách đề thi.');
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [reloadKey]);

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực học sinh'
        title='Đề thi đã xuất bản'
        description='Chọn một đề thi để bắt đầu làm bài.'
        actions={<Link to='/submissions/history' className={outlineLinkClass}>Lịch sử làm bài</Link>}
      />

      {loading ? <LoadingState label='Đang tải danh sách đề thi…' /> : error ? (
        <ErrorState message={error} onRetry={() => { setLoading(true); setReloadKey((key) => key + 1); }} />
      ) : exams.length === 0 ? (
        <EmptyState title='Chưa có đề thi' message='Hiện chưa có đề thi nào được xuất bản.' />
      ) : (
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {exams.map((exam) => (
            <article key={exam._id} className='flex flex-col justify-between gap-5 rounded-md border border-line-soft bg-surface p-5 shadow-card'>
              <div className='space-y-3'>
                <div className='flex items-start justify-between gap-3'>
                  <p className='text-ui-caption font-medium text-ink-muted'>{exam.subject}</p>
                  <Badge kind='exam' status={exam.status} />
                </div>
                <h2 className='break-words text-ui-title-sm font-semibold text-ink'>{exam.title}</h2>
                <p className='border-t border-line-soft pt-3 text-ui-caption text-ink-muted'>
                  {exam.questionCount ?? 0} câu · {exam.duration} phút
                </p>
              </div>
              <Link to={`/exams/${exam._id}/take`} className={primaryLinkClass}>Vào thi</Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
