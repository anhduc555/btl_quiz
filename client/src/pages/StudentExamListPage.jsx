import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Input from '../components/ui/Input';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const outlineLinkClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const primaryLinkClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-brand bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export default function StudentExamListPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [subject, setSubject] = useState('');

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

  const subjects = [...new Set(exams.map((exam) => exam.subject).filter(Boolean))];

  const visibleExams = exams.filter((exam) => {
    const matchesName = (exam.title || '')
      .toLowerCase()
      .includes(keyword.trim().toLowerCase());
    const matchesSubject = subject === '' || exam.subject === subject;
    return matchesName && matchesSubject;
  });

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
        <>
          <div className='grid gap-3 sm:grid-cols-2'>
            <Input
              label='Tìm đề theo tên'
              name='keyword'
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder='Nhập tên đề...'
            />
            <label className='grid gap-1.5 text-ui-body text-ink'>
              Lọc theo môn
              <select
                className='min-h-11 rounded-md border border-line-soft bg-surface px-3 py-2 text-ink'
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              >
                <option value=''>Tất cả môn</option>
                {subjects.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          {visibleExams.length === 0 ? (
            <EmptyState title='Không tìm thấy đề phù hợp' message='Hãy thử đổi từ khóa hoặc chọn môn khác.' />
          ) : (
            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
              {visibleExams.map((exam) => (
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
        </>
      )}
    </section>
  );
}