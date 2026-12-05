import ExamStats from '../components/ExamStats';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const outlineLinkClass =
  'inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const primaryLinkClass =
  'inline-flex min-h-11 items-center rounded-md bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

const ExamDetail = () => {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { status, message }
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    api.get(`/exams/${id}`)
      .then((response) => {
        if (!active) return;
        setExam(response.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setExam(null);
        setError({ status: err.response?.status, message: err.response?.data?.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, reloadKey]);

  const retryExam = () => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  const backLink = (
    <Link className={outlineLinkClass} to='/teacher/exams'>
      Quay lại danh sách
    </Link>
  );

  if (loading) return <LoadingState label='Đang tải chi tiết đề thi…' />;

  if (error || !exam) {
    const status = error?.status;
    const notFound = status === 404;
    const forbidden = status === 403;
    return (
      <section className='space-y-4'>
        <ErrorState
          title={notFound ? 'Không tìm thấy đề thi' : forbidden ? 'Không có quyền truy cập' : undefined}
          message={
            notFound
              ? 'Đề thi không tồn tại hoặc đã bị xóa.'
              : forbidden
                ? error.message || 'Bạn không có quyền truy cập đề thi này.'
                : error?.message || 'Không tải được chi tiết đề thi. Vui lòng thử lại.'
          }
          onRetry={notFound || forbidden ? undefined : retryExam}
        />
        <div>{backLink}</div>
      </section>
    );
  }

  const questions = exam.questions || [];
  const isDraft = exam.status === 'draft';

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực giảng viên'
        title={exam.title}
        description={`Môn học: ${exam.subject} · Thời gian: ${exam.duration} phút · ${questions.length} câu`}
        actions={(
          <div className='flex flex-wrap items-center gap-2'>
            <Badge kind='exam' status={exam.status} />
            {isDraft && (
              <Link className={primaryLinkClass} to={`/teacher/exams/edit/${exam._id}`}>
                Sửa đề thi
              </Link>
            )}
            {backLink}
          </div>
        )}
      />
      {exam.status === 'published' && <ExamStats examId={exam._id} />}

      {questions.length === 0 ? (
        <EmptyState title='Đề thi chưa có câu hỏi' message='Thêm câu hỏi để hoàn thiện đề thi.' />
      ) : (
        <section className='space-y-4' aria-label='Danh sách câu hỏi trong đề'>
          {questions.map((question, index) => (
            <article key={question._id || index} className='space-y-4 rounded-md border border-line-soft bg-surface p-4 shadow-card sm:p-5'>
              <h2 className='break-words text-ui-title-sm font-semibold text-ink'>Câu {index + 1}: {question.content}</h2>
              <div className='grid gap-3 sm:grid-cols-2'>
                {(question.options || []).map((option, optionIndex) => {
                  const correct = optionIndex === question.correctIndex;
                  return (
                    <div
                      key={optionIndex}
                      className={`break-words rounded-md border p-3 text-ui-body ${correct ? 'border-success bg-success-soft font-semibold text-success' : 'border-line-soft bg-surface text-ink'}`}
                    >
                      {['A', 'B', 'C', 'D'][optionIndex]}. {option}
                      {correct && <span className='ml-2 text-ui-caption'>(Đáp án đúng)</span>}
                    </div>
                  );
                })}
              </div>
              {question.explanation && (
                <p className='break-words rounded-md border-l-4 border-brand bg-page p-3 text-ui-caption text-ink-muted'>
                  <strong className='text-brand'>Lời giải:</strong> {question.explanation}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </section>
  );
};

export default ExamDetail;
