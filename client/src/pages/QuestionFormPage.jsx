import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QuestionForm from '../components/QuestionForm';
import {
  createQuestion,
  getQuestion,
  updateQuestion,
} from '../services/questionService';

export default function QuestionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [loadedId, setLoadedId] = useState('');
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return undefined;

    let active = true;
    getQuestion(id)
      .then(({ data }) => {
        if (!active) return;
        setQuestion(data);
        setLoadError('');
        setLoadedId(id);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err.response?.data?.message || 'Không tải được câu hỏi.',
        );
        setLoadedId(id);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (data) => {
    setSaving(true);
    setSaveError('');

    try {
      if (id) {
        await updateQuestion(id, data);
      } else {
        await createQuestion(data);
      }

      navigate('/teacher/questions', {
        state: {
          message: id ? 'Đã cập nhật câu hỏi.' : 'Đã tạo câu hỏi mới.',
        },
      });
    } catch (err) {
      setSaveError(
        err.response?.data?.message || 'Không lưu được câu hỏi.',
      );
    } finally {
      setSaving(false);
    }
  };

  const loading = Boolean(id) && loadedId !== id;
  const error = loading ? '' : loadError;

  return (
    <section
      className='mx-auto my-6 w-full max-w-3xl space-y-5 text-left sm:my-10'
      style={{ textAlign: 'left' }}
    >
      <header>
        <Link
          className='text-sm font-semibold text-blue-700 no-underline hover:underline'
          to='/teacher/questions'
        >
          ← Quay lại danh sách
        </Link>
        <h1
          className='mt-4 text-3xl font-bold tracking-tight text-slate-900'
          style={{
            margin: '1rem 0 1.25rem',
            fontSize: 'clamp(1.875rem, 4vw, 2.25rem)',
            fontWeight: 700,
            letterSpacing: '-0.025em',
          }}
        >
          {id ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}
        </h1>
      </header>

      {error ? (
        <div className='space-y-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800' role='alert'>
          <p>{error}</p>
          <Link className='font-semibold underline' to='/teacher/questions'>
            Về danh sách câu hỏi
          </Link>
        </div>
      ) : (
        <QuestionForm
          key={id ? `${id}-${question ? 'loaded' : 'loading'}` : 'new-question'}
          question={id ? question : null}
          loading={loading}
          saving={saving}
          error={saveError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/teacher/questions')}
        />
      )}
    </section>
  );
}
