import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QuestionForm from '../components/QuestionForm';
import ErrorState from '../components/ui/ErrorState';
import PageHeader from '../components/ui/PageHeader';
import {
  createQuestion,
  getQuestion,
  updateQuestion,
} from '../services/questionService';

const outlineLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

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
    <section className='mx-auto w-full max-w-3xl space-y-5'>
      <PageHeader
        eyebrow='Khu vực giảng viên'
        title={id ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}
        description='Nhập nội dung, bốn đáp án và chọn đáp án đúng.'
        actions={(
          <Link className={outlineLinkClass} to='/teacher/questions'>
            Quay lại danh sách
          </Link>
        )}
      />

      {error ? (
        <div className='space-y-3'>
          <ErrorState message={error} />
          <Link className='font-semibold text-brand underline' to='/teacher/questions'>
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
