import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteExam, getExams, publishExam } from '../services/examService';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const primaryLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const outlineLinkClass =
  'inline-flex min-h-11 items-center rounded-md border border-line px-3 py-2 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

const getCount = (exam) => exam.questionCount ?? exam.questions?.length ?? 0;

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text }

  useEffect(() => {
    let active = true;
    getExams()
      .then((response) => {
        if (!active) return;
        const data = response.data.items || response.data || [];
        setExams(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được danh sách đề thi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [reloadKey]);

  const retryExams = () => {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  };

  const handlePublish = async (exam) => {
    if (!window.confirm('Bạn có chắc chắn muốn xuất bản đề thi này? Học sinh sẽ có thể thấy và làm bài.')) return;
    setBusyId(exam._id);
    setBusyAction('publish');
    setFeedback(null);
    try {
      await publishExam(exam._id);
      setExams((current) => current.map((item) => (item._id === exam._id ? { ...item, status: 'published' } : item)));
      setFeedback({ type: 'success', text: `Đã xuất bản đề "${exam.title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Có lỗi xảy ra khi xuất bản đề thi. Vui lòng thử lại.',
      });
    } finally {
      setBusyId('');
      setBusyAction('');
    }
  };

  const handleDelete = async (exam) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa đề thi "${exam.title}" không?`)) return;
    setBusyId(exam._id);
    setBusyAction('delete');
    setFeedback(null);
    try {
      await deleteExam(exam._id);
      setExams((current) => current.filter((item) => item._id !== exam._id));
      setFeedback({ type: 'success', text: `Đã xóa đề "${exam.title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.status === 409
          ? 'Không thể xóa đề thi đã có học sinh làm bài.'
          : err.response?.data?.message || 'Có lỗi xảy ra khi xóa đề thi. Không đủ quyền hoặc lỗi server.',
      });
    } finally {
      setBusyId('');
      setBusyAction('');
    }
  };

  const createExamLink = (
    <Link to='/teacher/exams/create' className={primaryLinkClass}>
      Tạo đề thi mới
    </Link>
  );

  return (
    <section className='space-y-6'>
      <PageHeader
        eyebrow='Khu vực giảng viên'
        title='Danh sách đề thi'
        description='Quản lý đề thi, trạng thái xuất bản và câu hỏi được chọn.'
        actions={createExamLink}
      />

      {feedback?.type === 'success' && (
        <p className='rounded-md border border-success bg-success-soft px-4 py-3 text-ui-caption text-success' role='status'>
          {feedback.text}
        </p>
      )}
      {feedback?.type === 'error' && (
        <div className='rounded-md border border-danger bg-danger-soft px-4 py-3'>
          <ErrorState layout='inline' title={null} message={feedback.text} />
        </div>
      )}

      <div className='overflow-hidden rounded-md border border-line-soft bg-surface shadow-card'>
        {loading ? <LoadingState label='Đang tải danh sách đề thi…' /> : error ? (
          <ErrorState message={error} onRetry={retryExams} />
        ) : exams.length === 0 ? (
          <EmptyState title='Chưa có đề thi' message='Tạo đề thi đầu tiên để bắt đầu.' action={createExamLink} />
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[760px] border-collapse text-left text-ui-caption'>
              <thead className='bg-page text-ui-label uppercase tracking-wide text-ink-muted'>
                <tr className='border-b border-line-soft'>
                  <th className='p-3 font-semibold' scope='col'>Tên đề thi</th>
                  <th className='p-3 font-semibold' scope='col'>Môn học</th>
                  <th className='p-3 text-center font-semibold' scope='col'>Số câu hỏi</th>
                  <th className='p-3 text-center font-semibold' scope='col'>Thời gian</th>
                  <th className='p-3 text-center font-semibold' scope='col'>Trạng thái</th>
                  <th className='p-3 text-right font-semibold' scope='col'>Thao tác</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-line-soft'>
                {exams.map((exam) => (
                  <tr key={exam._id} className='hover:bg-page/70'>
                    <td className='max-w-sm break-words p-3 font-semibold text-ink'>{exam.title}</td>
                    <td className='break-words p-3 text-ink-muted'>{exam.subject}</td>
                    <td className='p-3 text-center font-semibold text-ink'>{getCount(exam)}</td>
                    <td className='whitespace-nowrap p-3 text-center text-ink-muted'>{exam.duration} phút</td>
                    <td className='p-3 text-center'><Badge kind='exam' status={exam.status} /></td>
                    <td className='p-3'>
                      <div className='flex flex-wrap justify-end gap-2'>
                        <Link className={outlineLinkClass} to={`/teacher/exams/${exam._id}`}>Xem</Link>
                        {exam.status === 'draft' && (
                          <Link className={outlineLinkClass} to={`/teacher/exams/edit/${exam._id}`}>Sửa</Link>
                        )}
                        {exam.status === 'draft' && (
                          <Button
                            size='sm'
                            loading={busyId === exam._id && busyAction === 'publish'}
                            loadingText='Đang lưu…'
                            disabled={Boolean(busyId)}
                            onClick={() => handlePublish(exam)}
                          >
                            Xuất bản
                          </Button>
                        )}
                        <Button
                          size='sm'
                          variant='danger'
                          loading={busyId === exam._id && busyAction === 'delete'}
                          loadingText='Đang xóa…'
                          disabled={Boolean(busyId)}
                          onClick={() => handleDelete(exam)}
                        >
                          Xóa
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default ExamList;
