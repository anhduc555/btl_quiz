import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QuestionForm from '../components/QuestionForm';
import { styles } from '../components/teacher/styles';
import { PageHeader } from '../components/teacher/ui';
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
    <section className={`${styles.page} max-w-3xl`} aria-labelledby='question-form-title'>
      <Link className={`${styles.link} text-sm`} to='/teacher/questions'>
        ← Quay lại danh sách
      </Link>
      <div className='mt-4'>
        <PageHeader
          title={<span id='question-form-title'>{id ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}</span>}
        />
      </div>

      {error ? (
        <div className='space-y-3 rounded-lg border border-[#e3b4bc] bg-[#fbeff1] p-5 text-[#7d182b]' role='alert'>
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
