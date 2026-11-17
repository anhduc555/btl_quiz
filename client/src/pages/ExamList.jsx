import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteExam, getExams, publishExam } from '../services/examService';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import LoadingState from '../components/ui/LoadingState';
import PageHeader from '../components/ui/PageHeader';

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [busyAction, setBusyAction] = useState('');

  const loadExams = useCallback(async () => {
    try {
      const response = await getExams();
      setExams(response.data.items || response.data || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được danh sách đề thi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getExams()
      .then((response) => {
        if (!active) return;
        setExams(response.data.items || response.data || []);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được danh sách đề thi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const retryExams = () => {
    setLoading(true);
    loadExams();
  };

  const handlePublish = async (examId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xuất bản đề thi này? Học sinh sẽ có thể thấy và làm bài.')) return;
    setBusyId(examId);
    setBusyAction('publish');
    try {
      await publishExam(examId);
      window.alert('Đã xuất bản đề thi thành công!');
      setExams((current) => current.map((exam) => exam._id === examId ? { ...exam, status: 'published' } : exam));
    } catch (err) {
      console.error('Lỗi khi xuất bản:', err);
      window.alert(err.response?.data?.message || 'Có lỗi xảy ra khi xuất bản đề thi. Vui lòng thử lại.');
    } finally {
      setBusyId('');
      setBusyAction('');
    }
  };

  const handleDelete = async (examId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đề thi này không?')) return;
    setBusyId(examId);
    setBusyAction('delete');
    try {
      await deleteExam(examId);
      window.alert('Đã xóa đề thi thành công!');
      setExams((current) => current.filter((exam) => exam._id !== examId));
    } catch (err) {
      console.error('Lỗi khi xóa:', err);
      window.alert(err.response?.status === 409
        ? 'Không thể xóa đề thi đã có học sinh làm bài!'
        : err.response?.data?.message || 'Có lỗi xảy ra khi xóa đề thi. Không đủ quyền hoặc lỗi server.');
    } finally {
      setBusyId('');
      setBusyAction('');
    }
  };

  const createExamLink = (
    <Link
      to='/teacher/exams/create'
      className='inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-4 py-2.5 font-semibold text-surface no-underline hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
    >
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
                    <td className='max-w-sm p-3 font-semibold text-ink'>{exam.title}</td>
                    <td className='p-3 text-ink-muted'>{exam.subject}</td>
                    <td className='p-3 text-center font-semibold text-ink'>{exam.questionCount || 0}</td>
                    <td className='p-3 text-center text-ink-muted'>{exam.duration} phút</td>
                    <td className='p-3 text-center'><Badge kind='exam' status={exam.status} /></td>
                    <td className='p-3'>
                      <div className='flex flex-wrap justify-end gap-2'>
                        <Link className='inline-flex min-h-11 items-center rounded-md border border-line px-3 py-2 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand' to={`/teacher/exams/${exam._id}`}>Xem</Link>
                        {exam.status === 'draft' && <Link className='inline-flex min-h-11 items-center rounded-md border border-line px-3 py-2 font-semibold text-ink no-underline hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand' to={`/teacher/exams/edit/${exam._id}`}>Sửa</Link>}
                        {exam.status === 'draft' && <Button size='sm' loading={busyId === exam._id && busyAction === 'publish'} loadingText='Đang lưu…' disabled={Boolean(busyId)} onClick={() => handlePublish(exam._id)}>Xuất bản</Button>}
                        <Button size='sm' variant='danger' loading={busyId === exam._id && busyAction === 'delete'} loadingText='Đang xóa…' disabled={Boolean(busyId)} onClick={() => handleDelete(exam._id)}>Xóa</Button>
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
