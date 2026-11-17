import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const ExamDetail = () => {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExam = useCallback(async () => {
    try {
      const response = await api.get(`/exams/${id}`);
      setExam(response.data);
      setError('');
    } catch (err) {
      console.error('Lỗi khi lấy chi tiết đề thi:', err);
      setError(err.response?.data?.message || 'Không tải được chi tiết đề thi.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    api.get(`/exams/${id}`)
      .then((response) => {
        if (!active) return;
        setExam(response.data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        console.error('Lỗi khi lấy chi tiết đề thi:', err);
        setError(err.response?.data?.message || 'Không tải được chi tiết đề thi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  const retryExam = () => {
    setLoading(true);
    loadExam();
  };

  const backLink = (
    <Link className='inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand' to='/teacher/exams'>
      Quay lại danh sách
    </Link>
  );

  if (loading) return <LoadingState label='Đang tải chi tiết đề thi…' />;
  if (error || !exam) return <ErrorState message={error || 'Không tìm thấy đề thi.'} onRetry={retryExam} />;

  const questions = exam.questions || [];

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực giảng viên'
        title={exam.title}
        description={`Môn học: ${exam.subject} · Thời gian: ${exam.duration} phút · ${questions.length} câu`}
        actions={(
          <div className='flex flex-wrap items-center gap-2'>
            <Badge kind='exam' status={exam.status} />
            {backLink}
          </div>
        )}
      />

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
                      className={`rounded-md border p-3 text-ui-body ${correct ? 'border-success bg-success-soft font-semibold text-success' : 'border-line-soft bg-surface text-ink'}`}
                    >
                      {['A', 'B', 'C', 'D'][optionIndex]}. {option}
                      {correct && <span className='ml-2 text-ui-caption'>(Đáp án đúng)</span>}
                    </div>
                  );
                })}
              </div>
              {question.explanation && (
                <p className='rounded-md border-l-4 border-brand bg-page p-3 text-ui-caption text-ink-muted'>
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
