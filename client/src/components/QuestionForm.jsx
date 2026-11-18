import { useState } from 'react';
import Button from './ui/Button';
import ErrorState from './ui/ErrorState';
import Input from './ui/Input';
import LoadingState from './ui/LoadingState';
import Select from './ui/Select';
import Textarea from './ui/Textarea';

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

  if (loading) return <LoadingState label='Đang tải câu hỏi…' />;

  return (
    <form
      className='space-y-6 rounded-md border border-line-soft bg-surface p-4 shadow-card sm:p-6'
      onSubmit={handleSubmit}
    >
      {(validationError || error) && (
        <ErrorState layout='inline' title={null} message={validationError || error} />
      )}

      <Textarea
        label='Nội dung câu hỏi'
        name='content'
        value={form.content}
        onChange={(event) => setForm({ ...form, content: event.target.value })}
        required
      />

      <fieldset className='space-y-3'>
        <legend className='mb-2 text-ui-caption font-semibold text-ink'>
          Các đáp án — chọn nút radio ở đáp án đúng
        </legend>
        {form.options.map((option, index) => (
          <div className='flex items-end gap-3' key={index}>
            <input
              className='mb-3 size-5 shrink-0 accent-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
              type='radio'
              name='correctIndex'
              value={index}
              checked={form.correctIndex === String(index)}
              onChange={(event) =>
                setForm({ ...form, correctIndex: event.target.value })
              }
              aria-label={`Chọn đáp án ${index + 1} là đáp án đúng`}
            />
            <div className='min-w-0 flex-1'>
              <Input
                label={`Đáp án ${index + 1}`}
                type='text'
                value={option}
                onChange={(event) => {
                  const options = [...form.options];
                  options[index] = event.target.value;
                  setForm({ ...form, options });
                }}
                required
              />
            </div>
          </div>
        ))}
      </fieldset>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Input
          label='Môn học'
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
        <Select
          label='Độ khó'
          value={form.difficulty}
          onChange={(event) => setForm({ ...form, difficulty: event.target.value })}
        >
          <option value='easy'>Dễ</option>
          <option value='medium'>Trung bình</option>
          <option value='hard'>Khó</option>
        </Select>
      </div>

      <div className='flex flex-col-reverse gap-3 border-t border-line-soft pt-4 sm:flex-row sm:justify-end'>
        <Button variant='secondary' type='button' onClick={onCancel} disabled={saving}>
          Hủy
        </Button>
        <Button type='submit' loading={saving} loadingText='Đang lưu…'>
          {question ? 'Lưu thay đổi' : 'Tạo câu hỏi'}
        </Button>
      </div>
    </form>
  );
}
