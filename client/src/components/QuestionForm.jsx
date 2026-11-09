import { useState } from 'react';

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
      <p className='rounded-xl border border-slate-200 bg-white p-6 text-slate-600' role='status'>
        Đang tải câu hỏi…
      </p>
    );
  }

  return (
    <form
      className='space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'
      onSubmit={handleSubmit}
    >
      {(validationError || error) && (
        <p className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700' role='alert'>
          {validationError || error}
        </p>
      )}

      <label className='block space-y-2'>
        <span className='text-sm font-semibold text-slate-800'>Nội dung câu hỏi</span>
        <textarea
          className='min-h-28 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
          name='content'
          value={form.content}
          onChange={(event) => setForm({ ...form, content: event.target.value })}
          required
        />
      </label>

      <fieldset className='space-y-3'>
        <legend className='mb-2 text-sm font-semibold text-slate-800'>
          Các đáp án — chọn nút radio ở đáp án đúng
        </legend>
        {form.options.map((option, index) => (
          <div className='flex items-start gap-3' key={index}>
            <input
              className='mt-3 size-4 accent-blue-600'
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
              <span className='text-xs font-medium text-slate-500'>
                Đáp án {index + 1}
              </span>
              <input
                className='w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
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
        <label className='block space-y-2'>
          <span className='text-sm font-semibold text-slate-800'>Môn học</span>
          <input
            className='w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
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

        <label className='block space-y-2'>
          <span className='text-sm font-semibold text-slate-800'>Độ khó</span>
          <select
            className='w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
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

      <div className='flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end'>
        <button
          className='rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50'
          type='button'
          onClick={onCancel}
          disabled={saving}
        >
          Hủy
        </button>
        <button
          className='rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60'
          type='submit'
          disabled={saving}
        >
          {saving ? 'Đang lưu…' : question ? 'Lưu thay đổi' : 'Tạo câu hỏi'}
        </button>
      </div>
    </form>
  );
}
