import { useState } from 'react';
import { styles } from './teacher/styles';
import { Notice, StateBox } from './teacher/ui';

const createInitialForm = (question) => ({
  content: question?.content || '',
  options: question?.options || ['', '', '', ''],
  correctIndex: question ? String(question.correctIndex) : '',
  subject: question?.subject || '',
  difficulty: question?.difficulty || 'medium',
});

export default function QuestionForm({
  question,
  loading,
  saving,
  error,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => createInitialForm(question));
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setValidationError('');

    if (!form.content.trim()) {
      setValidationError('Nội dung câu hỏi không được để trống.');
      return;
    }

    if (form.options.some((option) => !option.trim())) {
      setValidationError('Vui lòng nhập đủ 4 đáp án.');
      return;
    }

    if (!form.subject.trim()) {
      setValidationError('Môn học không được để trống.');
      return;
    }

    if (form.correctIndex === '') {
      setValidationError('Vui lòng chọn đáp án đúng.');
      return;
    }

    onSubmit({
      content: form.content.trim(),
      options: form.options.map((option) => option.trim()),
      correctIndex: Number(form.correctIndex),
      subject: form.subject.trim(),
      difficulty: form.difficulty,
    });
  };

  if (loading) {
    return (
      <div className={styles.card}>
        <StateBox role='status'>Đang tải câu hỏi…</StateBox>
      </div>
    );
  }

  return (
    <form
      className={`${styles.card} space-y-5 p-4 sm:p-6`}
      onSubmit={handleSubmit}
    >
      {(validationError || error) && (
        <Notice>{validationError || error}</Notice>
      )}

      <label className='block'>
        <span className={styles.label}>Nội dung câu hỏi</span>
        <textarea
          className={`${styles.input} min-h-28`}
          name='content'
          value={form.content}
          onChange={(event) => setForm({ ...form, content: event.target.value })}
          required
        />
      </label>

      <fieldset className='space-y-3'>
        <legend className={styles.label}>
          Các đáp án — chọn nút radio ở đáp án đúng
        </legend>
        {form.options.map((option, index) => (
          <div className='flex items-start gap-3' key={index}>
            <input
              className='mt-9 size-4 shrink-0 accent-[#951e34]'
              type='radio'
              name='correctIndex'
              value={index}
              checked={form.correctIndex === String(index)}
              onChange={(event) =>
                setForm({ ...form, correctIndex: event.target.value })
              }
              aria-label={`Chọn đáp án ${index + 1} là đáp án đúng`}
            />
            <label className='min-w-0 flex-1 space-y-1'>
              <span className='text-xs font-medium text-[#5b5c63]'>
                Đáp án {index + 1}
              </span>
              <input
                className={styles.input}
                type='text'
                value={option}
                onChange={(event) => {
                  const options = [...form.options];
                  options[index] = event.target.value;
                  setForm({ ...form, options });
                }}
                required
              />
            </label>
          </div>
        ))}
      </fieldset>

      <div className='grid gap-4 sm:grid-cols-2'>
        <label className='block'>
          <span className={styles.label}>Môn học</span>
          <input
            className={styles.input}
            type='text'
            list='question-subject-options'
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value })}
            required
          />
          <datalist id='question-subject-options'>
            <option value='Lập trình Web' />
            <option value='Cơ sở dữ liệu' />
            <option value='Mạng máy tính' />
          </datalist>
        </label>

        <label className='block'>
          <span className={styles.label}>Độ khó</span>
          <select
            className={styles.input}
            value={form.difficulty}
            onChange={(event) =>
              setForm({ ...form, difficulty: event.target.value })
            }
          >
            <option value='easy'>Dễ</option>
            <option value='medium'>Trung bình</option>
            <option value='hard'>Khó</option>
          </select>
        </label>
      </div>

      <div className='flex flex-col-reverse gap-3 border-t border-[#ececea] pt-4 sm:flex-row sm:justify-end'>
        <button
          className={styles.btnSecondary}
          type='button'
          onClick={onCancel}
          disabled={saving}
        >
          Hủy
        </button>
        <button
          className={styles.btnPrimary}
          type='submit'
          disabled={saving}
        >
          {saving ? 'Đang lưu…' : question ? 'Lưu thay đổi' : 'Tạo câu hỏi'}
        </button>
      </div>
    </form>
  );
}
