import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api'; // Dùng api mặc định để có sẵn token & config
import { styles } from '../components/teacher/styles';
import { Notice, PageHeader, StateBox } from '../components/teacher/ui';

const ExamForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Có ID trên URL tức là đang ở chế độ Sửa
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 60,
    questions: [],
    status: 'draft',
  });

  const [availableQuestions, setAvailableQuestions] = useState([]);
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
        // 1. Luôn tải danh sách ngân hàng câu hỏi
        const qRes = await api.get('/questions');
        if (!active) return;
        setAvailableQuestions(qRes.data.items || qRes.data || []);

        // 2. Nếu đang Sửa, tải dữ liệu đề thi cũ đắp vào Form
        if (isEditMode) {
          const examRes = await api.get(`/exams/${id}`);
          if (!active) return;
          const examData = examRes.data;
          setFormData({
            title: examData.title,
            subject: examData.subject,
            duration: examData.duration,
            // Map mảng object câu hỏi thành mảng ID để checkbox hoạt động đúng
            questions: (examData.questions || []).map((q) => q._id || q),
            status: examData.status,
          });
        }
        setLoadError('');
      } catch (error) {
        if (!active) return;
        setLoadError(
          error.response?.data?.message || 'Không thể tải dữ liệu. Vui lòng thử lại.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, [id, isEditMode, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setLoadError('');
    setReloadKey((key) => key + 1);
  };

  const handleCheckboxChange = (questionId) => {
    setFormData((prev) => {
      const isSelected = prev.questions.includes(questionId);
      if (isSelected) {
        return { ...prev, questions: prev.questions.filter((qid) => qid !== questionId) };
      }
      return { ...prev, questions: [...prev.questions, questionId] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.title.trim() || !formData.subject.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ Tên đề thi và Môn học.');
      return;
    }
    if (formData.duration <= 0) {
      setErrorMsg('Thời gian làm bài phải lớn hơn 0 phút.');
      return;
    }
    if (formData.questions.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 câu hỏi cho đề thi!');
      return;
    }

    try {
      setIsSubmitting(true);
      if (isEditMode) {
        await api.put(`/exams/${id}`, formData);
      } else {
        await api.post('/exams', formData);
      }
      navigate('/teacher/exams');
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi lưu đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleQuestions = useMemo(() => {
    const term = keyword.trim().toLowerCase();
    if (!term) return availableQuestions.map((q, index) => ({ q, number: index + 1 }));
    return availableQuestions
      .map((q, index) => ({ q, number: index + 1 }))
      .filter(
        ({ q }) =>
          (q.content || '').toLowerCase().includes(term) ||
          (q.subject || '').toLowerCase().includes(term)
      );
  }, [availableQuestions, keyword]);

  // Câu đã chọn nhưng không nằm trong danh sách đang tải (ví dụ đề cũ chứa câu ngoài trang đầu)
  const hiddenSelectedCount = useMemo(() => {
    const ids = new Set(availableQuestions.map((q) => q._id));
    return formData.questions.filter((qid) => !ids.has(qid)).length;
  }, [availableQuestions, formData.questions]);

  const title = isEditMode ? 'Sửa đề thi' : 'Tạo đề thi mới';

  return (
    <section className={`${styles.page} max-w-4xl`} aria-labelledby='exam-form-title'>
      <Link className={`${styles.link} text-sm`} to='/teacher/exams'>
        ← Quay lại danh sách
      </Link>
      <div className='mt-4'>
        <PageHeader title={<span id='exam-form-title'>{title}</span>} />
      </div>

      {loading && !loadError ? (
        <div className={styles.card}>
          <StateBox role='status'>Đang tải dữ liệu…</StateBox>
        </div>
      ) : loadError ? (
        <Notice onAction={handleRetry}>{loadError}</Notice>
      ) : (
        <form onSubmit={handleSubmit} className={`${styles.card} space-y-6 p-4 sm:p-6`}>
          {errorMsg && <Notice>{errorMsg}</Notice>}

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div className='md:col-span-2'>
              <label className={styles.label} htmlFor='exam-title'>Tên đề thi</label>
              <input
                id='exam-title'
                type='text'
                className={styles.input}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={styles.label} htmlFor='exam-subject'>Môn học</label>
              <input
                id='exam-subject'
                type='text'
                className={styles.input}
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={styles.label} htmlFor='exam-duration'>Thời gian (phút)</label>
              <input
                id='exam-duration'
                type='number'
                className={styles.input}
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                min='1'
                required
              />
            </div>
          </div>

          <div className='border-t border-[#ececea] pt-5'>
            <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
              <h2 className='m-0 text-lg font-semibold text-[#202127]' style={{ fontSize: '1.125rem', margin: 0, textAlign: 'left' }}>
                Chọn câu hỏi từ ngân hàng
              </h2>
              <span className='rounded-full bg-[#f6e4e8] px-3 py-1 text-sm font-semibold text-[#7d182b]' aria-live='polite'>
                Đã chọn: {formData.questions.length} câu
              </span>
            </div>

            {hiddenSelectedCount > 0 && (
              <Notice tone='warning'>
                {hiddenSelectedCount} câu đã chọn không nằm trong danh sách đang hiển thị bên dưới; các câu này vẫn được giữ khi lưu đề.
              </Notice>
            )}

            {availableQuestions.length === 0 ? (
              <div className='rounded-lg border border-dashed border-[#c9c9c6] bg-[#f7f7f6]'>
                <StateBox>Ngân hàng câu hỏi đang trống.</StateBox>
              </div>
            ) : (
              <>
                <label className='sr-only' htmlFor='exam-question-search'>Tìm câu hỏi</label>
                <input
                  id='exam-question-search'
                  type='search'
                  className={`${styles.input} mb-3`}
                  placeholder='Tìm theo nội dung hoặc môn học…'
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
                {visibleQuestions.length === 0 ? (
                  <p className={`py-6 text-center ${styles.muted}`}>Không có câu hỏi nào khớp từ khóa.</p>
                ) : (
                  <ul className='m-0 max-h-[28rem] list-none space-y-2 overflow-y-auto p-0 pr-1'>
                    {visibleQuestions.map(({ q, number }) => {
                      const selected = formData.questions.includes(q._id);
                      return (
                        <li key={q._id}>
                          <label
                            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                              selected
                                ? 'border-[#951e34] bg-[#fbeff1]'
                                : 'border-[#dcdcda] bg-white hover:border-[#9a9a97]'
                            }`}
                          >
                            <input
                              type='checkbox'
                              className='mt-1 size-4 shrink-0 cursor-pointer accent-[#951e34]'
                              checked={selected}
                              onChange={() => handleCheckboxChange(q._id)}
                            />
                            <span className='min-w-0 flex-1'>
                              <span className='block break-words text-[0.95rem] text-[#202127]'>
                                <span className='mr-1 font-semibold text-[#951e34]'>#{number}</span>
                                {q.content}
                              </span>
                              <span className='mt-1.5 inline-block rounded bg-[#ececea] px-2 py-0.5 text-xs font-semibold text-[#3a3b42]'>
                                {q.subject || 'Chưa phân loại'}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>

          <div className='flex flex-col-reverse gap-3 border-t border-[#ececea] pt-4 sm:flex-row sm:justify-end'>
            <Link className={styles.btnSecondary} to='/teacher/exams'>
              Hủy
            </Link>
            <button type='submit' disabled={isSubmitting} className={styles.btnPrimary}>
              {isSubmitting ? 'Đang lưu…' : isEditMode ? 'Cập nhật đề thi' : 'Lưu đề thi'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};

export default ExamForm;
