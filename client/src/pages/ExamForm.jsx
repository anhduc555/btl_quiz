import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Input from '../components/ui/Input';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const ExamForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [formData, setFormData] = useState({ title: '', subject: '', duration: 60, questions: [], status: 'draft' });
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const qRes = await api.get('/questions?limit=200');
        setAvailableQuestions(qRes.data.items || qRes.data || []);
        if (isEditMode) {
          const examRes = await api.get(`/exams/${id}`);
          const examData = examRes.data;
          setFormData({
            title: examData.title,
            subject: examData.subject,
            duration: examData.duration,
            questions: examData.questions.map((question) => question._id || question),
            status: examData.status,
          });
        }
      } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        setErrorMsg(error.response?.data?.message || 'Không thể tải dữ liệu. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEditMode]);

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
      console.error(error);
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi lưu đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực giảng viên'
        title={isEditMode ? 'Sửa đề thi' : 'Tạo đề thi mới'}
        description='Điền thông tin đề và chọn câu hỏi từ ngân hàng.'
      />

      {loading ? <LoadingState label='Đang tải dữ liệu đề thi và câu hỏi…' /> : errorMsg && !availableQuestions.length && isEditMode ? (
        <ErrorState message={errorMsg} />
      ) : (
        <form onSubmit={handleSubmit} className='space-y-6 rounded-md border border-line-soft bg-surface p-4 shadow-card sm:p-6'>
          {errorMsg && <ErrorState layout='inline' message={errorMsg} />}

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
              <span className='rounded-pill bg-brand-soft px-3 py-1 text-ui-caption font-semibold text-brand'>Đã chọn: {formData.questions.length} câu</span>
            </div>

            {availableQuestions.length === 0 ? (
              <EmptyState title='Ngân hàng câu hỏi đang trống' message='Hãy tạo câu hỏi trước khi lập đề thi.' />
            ) : (
              <div className='grid max-h-96 gap-3 overflow-y-auto pr-1'>
                {availableQuestions.map((question, index) => {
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
                          <span className='text-brand'>Câu {index + 1}:</span> {question.content}
                        </span>
                        <span className='mt-1 block text-ui-caption text-ink-muted'>Môn: {question.subject || 'Chưa phân loại'}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          <div className='flex justify-end border-t border-line-soft pt-4'>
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
