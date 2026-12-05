import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const formatDateTime = (value) =>
  value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

export default function ExamResultPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [submission, setSubmission] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get(`/submissions/${id}`)
      .then(({ data }) => {
        if (active) setSubmission(data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được kết quả.');
      });

    return () => { active = false; };
  }, [id]);

  const backLink = user?.role === 'teacher' ? '/teacher/exams' : '/submissions/history';
  const backLabel = user?.role === 'teacher' ? 'Quay lại danh sách đề thi' : 'Quay lại lịch sử làm bài';
  const backAction = (
    <Link to={backLink} className='inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'>
      {backLabel}
    </Link>
  );

  if (error) {
    return (
      <section className='space-y-5'>
        <PageHeader eyebrow='Kết quả bài thi' title='Không tải được kết quả' actions={backAction} />
        <ErrorState message={error} />
      </section>
    );
  }

  if (!submission) return <LoadingState label='Đang tải kết quả bài làm…' />;

  const submitted = submission.status === 'submitted';

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Kết quả bài thi'
        title={submission.exam?.title || 'Bài làm'}
        description={submission.exam?.subject ? `Môn học: ${submission.exam.subject}` : undefined}
        actions={(
          <div className='flex items-center gap-3'>
            <Badge kind='submission' status={submission.status} />
            {backAction}
          </div>
        )}
      />

      <article className='mx-auto w-full max-w-2xl space-y-6 rounded-md border border-line-soft bg-surface p-5 shadow-card sm:p-8'>
        {submitted ? (
          <div className='grid justify-items-center gap-3 border-b border-line-soft pb-6 text-center'>
            <p className='text-ui-label font-semibold uppercase tracking-wide text-ink-muted'>Điểm bài thi</p>
            <p className='text-5xl font-bold text-brand' aria-label={`Điểm ${submission.score} trên 10`}>
              {submission.score}<span className='ml-2 text-ui-title-sm font-semibold text-ink-muted'>/ 10</span>
            </p>
            <p className='text-ui-body text-ink'>
              Trả lời đúng <strong>{submission.correctCount}</strong> / {submission.total} câu
            </p>
          </div>
        ) : (
          <div className='rounded-md border border-warning bg-warning-soft p-4 text-ui-body text-warning' role='status'>
            Bài làm này chưa được nộp nên chưa có điểm.
          </div>
        )}

        <dl className='grid gap-4 text-ui-caption sm:grid-cols-2'>
          <div>
            <dt className='text-ink-muted'>Thời gian bắt đầu</dt>
            <dd className='mt-1 font-medium text-ink'>{formatDateTime(submission.startedAt)}</dd>
          </div>
          {submitted && (
            <div>
              <dt className='text-ink-muted'>Thời gian nộp bài</dt>
              <dd className='mt-1 font-medium text-ink'>{formatDateTime(submission.submittedAt)}</dd>
            </div>
          )}
          {user?.role === 'teacher' && submission.user?.name && (
            <div className='sm:col-span-2'>
              <dt className='text-ink-muted'>Thí sinh</dt>
              <dd className='mt-1 font-medium text-ink'>{submission.user.name} ({submission.user.email})</dd>
            </div>
          )}
        </dl>
      </article>

      <div className='flex justify-center gap-3'>
        {backAction}
        {user?.role !== 'teacher' && (
          <Link to='/exams' className='inline-flex min-h-11 items-center justify-center rounded-md border border-brand bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'>
            Danh sách đề thi
          </Link>
        )}
      </div>
    </section>
  );
}
