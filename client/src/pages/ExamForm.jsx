import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Input from '../components/ui/Input';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const outlineLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

// Server giới hạn tối đa 100 câu mỗi lần gọi GET /questions.
const QUESTION_LIMIT = 100;

const ExamForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [formData, setFormData] = useState({ title: '', subject: '', duration: 60, questions: [], status: 'draft' });
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [questionTotal, setQuestionTotal] = useState(0);
  const [questionPage, setQuestionPage] = useState(1);
  const [questionLoading, setQuestionLoading] = useState(true);
  const [questionError, setQuestionError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        if (isEditMode) {
          const examRes = await api.get(`/exams/${id}`);
          if (!active) return;
          const examData = examRes.data;
          setFormData({
            title: examData.title,
            subject: examData.subject,
            duration: examData.duration,
            questions: (examData.questions || []).map((question) => question._id || question),
            status: examData.status,
          });
        }
        setLoadError('');
      } catch (error) {
        if (!active) return;
        setLoadError(error.response?.data?.message || 'Không thể tải dữ liệu. Vui lòng thử lại.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, [id, isEditMode, reloadKey]);

  useEffect(() => {
    let active = true;
    const fetchQuestions = async () => {
      setQuestionLoading(true);
      try {
        const params = new URLSearchParams({ page: String(questionPage), limit: String(QUESTION_LIMIT) });
        if (keyword.trim()) params.set('q', keyword.trim());
        const response = await api.get(`/questions?${params.toString()}`);
        if (!active) return;
        setAvailableQuestions(response.data.items || []);
        setQuestionTotal(response.data.total || 0);
        setQuestionError('');
      } catch (error) {
        if (active) setQuestionError(error.response?.data?.message || 'Không thể tải ngân hàng câu hỏi. Vui lòng thử lại.');
      } finally {
        if (active) setQuestionLoading(false);
      }
    };

    fetchQuestions();
    return () => { active = false; };
  }, [keyword, questionPage, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setLoadError('');
    setReloadKey((key) => key + 1);
  };

  const handleCheckboxChange = (questionId) => {
    setFormData((previous) => {
      const selected = previous.questions.includes(questionId);
      return selected
        ? { ...previous, questions: previous.questions.filter((item) => item !== questionId) }
        : { ...previous, questions: [...previous.questions, questionId] };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    if (!formData.title.trim() || !formData.subject.trim()) return setErrorMsg('Vui lòng nhập đầy đủ Tên đề thi và Môn học.');
    if (formData.duration <= 0) return setErrorMsg('Thời gian làm bài phải lớn hơn 0 phút.');
    if (formData.questions.length === 0) return setErrorMsg('Vui lòng chọn ít nhất 1 câu hỏi cho đề thi!');

    try {
      setIsSubmitting(true);
      if (isEditMode) await api.put(`/exams/${id}`, formData);
      else await api.post('/exams', formData);
      navigate('/teacher/exams');
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi lưu đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleQuestions = availableQuestions.map((question, index) => ({
    question,
    number: (questionPage - 1) * QUESTION_LIMIT + index + 1,
  }));
  const totalQuestionPages = Math.max(1, Math.ceil(questionTotal / QUESTION_LIMIT));

  // Câu đã chọn nhưng không nằm trong danh sách đã tải (đề cũ có thể chứa câu ngoài 100 câu đầu).
  const hiddenSelectedCount = useMemo(() => {
    const ids = new Set(availableQuestions.map((question) => question._id));
    return formData.questions.filter((questionId) => !ids.has(questionId)).length;
  }, [availableQuestions, formData.questions]);

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực giảng viên'
        title={isEditMode ? 'Sửa đề thi' : 'Tạo đề thi mới'}
        description='Điền thông tin đề và chọn câu hỏi từ ngân hàng.'
        actions={<Link className={outlineLinkClass} to='/teacher/exams'>Quay lại danh sách</Link>}
      />

      {loading ? <LoadingState label='Đang tải dữ liệu đề thi và câu hỏi…' /> : loadError ? (
        <ErrorState message={loadError} onRetry={handleRetry} />
      ) : (
        <form onSubmit={handleSubmit} className='space-y-6 rounded-md border border-line-soft bg-surface p-4 shadow-card sm:p-6'>
          {errorMsg && <ErrorState layout='inline' title={null} message={errorMsg} />}

          <div className='grid gap-4 md:grid-cols-2'>
            <Input
              label='Tên đề thi'
              value={formData.title}
              onChange={(event) => setFormData({ ...formData, title: event.target.value })}
              required
            />
            <Input
              label='Môn học'
              value={formData.subject}
              onChange={(event) => setFormData({ ...formData, subject: event.target.value })}
              required
            />
            <Input
              label='Thời gian (phút)'
              type='number'
              min='1'
              value={formData.duration}
              onChange={(event) => setFormData({ ...formData, duration: Number(event.target.value) })}
              required
            />
          </div>

          <section className='space-y-4 border-t border-line-soft pt-5' aria-labelledby='exam-question-selection'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <h2 id='exam-question-selection' className='text-ui-title-sm font-semibold text-ink'>Chọn câu hỏi từ ngân hàng</h2>
              <span className='rounded-pill bg-brand-soft px-3 py-1 text-ui-caption font-semibold text-brand' aria-live='polite'>
                Đã chọn: {formData.questions.length} câu
              </span>
            </div>

            {hiddenSelectedCount > 0 && (
              <p className='rounded-md border border-warning bg-warning-soft px-4 py-3 text-ui-caption text-warning' role='status'>
                {hiddenSelectedCount} câu đã chọn nằm ngoài trang/từ khóa hiện tại; các câu này vẫn được giữ khi lưu đề.
              </p>
            )}

            {questionLoading ? <LoadingState label='Đang tải câu hỏi…' /> : questionError ? (
              <ErrorState message={questionError} onRetry={handleRetry} />
            ) : questionTotal === 0 ? (
              <EmptyState title='Ngân hàng câu hỏi đang trống' message='Hãy tạo câu hỏi trước khi lập đề thi.' />
            ) : (
              <>
                <Input
                  type='search'
                  label='Tìm câu hỏi'
                  placeholder='Tìm theo nội dung hoặc môn học…'
                  value={keyword}
                  onChange={(event) => {
                    setKeyword(event.target.value);
                    setQuestionPage(1);
                  }}
                />
                {visibleQuestions.length === 0 ? (
                  <p className='py-6 text-center text-ui-caption text-ink-muted'>Không có câu hỏi nào khớp từ khóa.</p>
                ) : (
                  <div className='grid max-h-96 gap-3 overflow-y-auto pr-1'>
                    {visibleQuestions.map(({ question, number }) => {
                      const checked = formData.questions.includes(question._id);
                      return (
                        <label
                          key={question._id}
                          className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${checked ? 'border-brand bg-brand-soft' : 'border-line-soft bg-surface hover:bg-page'}`}
                        >
                          <input
                            className='mt-1 size-5 shrink-0 accent-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
                            type='checkbox'
                            checked={checked}
                            onChange={() => handleCheckboxChange(question._id)}
                          />
                          <span className='min-w-0 flex-1'>
                            <span className='block break-words font-semibold text-ink'>
                              <span className='text-brand'>Câu {number}:</span> {question.content}
                            </span>
                            <span className='mt-1 block text-ui-caption text-ink-muted'>Môn: {question.subject || 'Chưa phân loại'}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
                <div className='flex flex-wrap items-center justify-between gap-3' aria-label='Phân trang câu hỏi'>
                  <p className='text-ui-caption text-ink-muted'>Trang {questionPage}/{totalQuestionPages} · {questionTotal} câu hỏi</p>
                  <div className='flex gap-2'>
                    <Button variant='secondary' size='sm' disabled={questionPage <= 1} onClick={() => setQuestionPage((page) => page - 1)}>
                      Trang trước
                    </Button>
                    <Button variant='secondary' size='sm' disabled={questionPage >= totalQuestionPages} onClick={() => setQuestionPage((page) => page + 1)}>
                      Trang sau
                    </Button>
                  </div>
                </div>
              </>
            )}
          </section>

          <div className='flex flex-col-reverse gap-3 border-t border-line-soft pt-4 sm:flex-row sm:justify-end'>
            <Link className={outlineLinkClass} to='/teacher/exams'>Hủy</Link>
            <Button type='submit' loading={isSubmitting} loadingText='Đang lưu…'>
              {isEditMode ? 'Cập nhật đề thi' : 'Lưu đề thi'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
};

export default ExamForm;
