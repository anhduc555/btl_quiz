import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getExams, publishExam, deleteExam } from '../services/examService';
import { styles } from '../components/teacher/styles';
import { Badge, Notice, PageHeader, StateBox } from '../components/teacher/ui';

const getCount = (exam) => exam.questionCount ?? exam.questions?.length ?? 0;

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState(null); // { tone, text }

  useEffect(() => {
    let active = true;

    getExams()
      .then((res) => {
        if (!active) return;
        const data = res.data.items || res.data || [];
        setExams(Array.isArray(data) ? data : []);
        setLoadError('');
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.response?.data?.message || 'Không tải được danh sách đề thi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setLoadError('');
    setReloadKey((key) => key + 1);
  };

  const handlePublish = async (exam) => {
    if (!window.confirm('Bạn có chắc chắn muốn xuất bản đề thi này? Học sinh sẽ có thể thấy và làm bài.')) return;

    setBusyId(exam._id);
    setFeedback(null);
    try {
      await publishExam(exam._id);
      setExams((current) =>
        current.map((item) => (item._id === exam._id ? { ...item, status: 'published' } : item))
      );
      setFeedback({ tone: 'success', text: `Đã xuất bản đề "${exam.title}".` });
    } catch (error) {
      setFeedback({
        tone: 'error',
        text: error.response?.data?.message || 'Có lỗi xảy ra khi xuất bản đề thi. Vui lòng thử lại.',
      });
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (exam) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa đề thi "${exam.title}" không?`)) return;

    setBusyId(exam._id);
    setFeedback(null);
    try {
      await deleteExam(exam._id);
      setExams((current) => current.filter((item) => item._id !== exam._id));
      setFeedback({ tone: 'success', text: `Đã xóa đề "${exam.title}".` });
    } catch (error) {
      setFeedback({
        tone: 'error',
        text:
          error.response?.status === 409
            ? 'Không thể xóa đề thi đã có học sinh làm bài.'
            : error.response?.data?.message || 'Có lỗi xảy ra khi xóa đề thi. Không đủ quyền hoặc lỗi server.',
      });
    } finally {
      setBusyId('');
    }
  };

  const renderActions = (exam) => {
    const busy = busyId === exam._id;
    const isDraft = exam.status === 'draft';

    return (
      <div className='flex flex-wrap items-center gap-2'>
        <Link className={`${styles.btnSecondary} ${styles.btnSmall}`} to={`/teacher/exams/${exam._id}`}>
          Xem
        </Link>
        {isDraft && (
          <Link className={`${styles.btnSecondary} ${styles.btnSmall}`} to={`/teacher/exams/edit/${exam._id}`}>
            Sửa
          </Link>
        )}
        {isDraft && (
          <button
            className={`${styles.btnPrimary} ${styles.btnSmall}`}
            type='button'
            disabled={busy}
            onClick={() => handlePublish(exam)}
          >
            {busy ? 'Đang xử lý…' : 'Xuất bản'}
          </button>
        )}
        <button
          className={`${styles.btnDanger} ${styles.btnSmall}`}
          type='button'
          disabled={busy}
          onClick={() => handleDelete(exam)}
        >
          Xóa
        </button>
      </div>
    );
  };

  const statusBadge = (exam) => (
    <Badge tone={exam.status === 'published' ? 'published' : 'draft'}>
      {exam.status === 'published' ? 'Đã xuất bản' : 'Nháp'}
    </Badge>
  );

  return (
    <section className={styles.page} aria-labelledby='exam-list-title'>
      <PageHeader
        title={<span id='exam-list-title'>Danh sách đề thi</span>}
        description='Đề thi do bạn tạo. Đề nháp có thể sửa và xuất bản để học sinh làm bài.'
        actions={
          <Link className={styles.btnPrimary} to='/teacher/exams/create'>
            + Tạo đề thi mới
          </Link>
        }
      />

      {feedback && (
        <Notice tone={feedback.tone} onDismiss={() => setFeedback(null)}>
          {feedback.text}
        </Notice>
      )}
      {loadError && <Notice onAction={loading ? undefined : handleRetry}>{loadError}</Notice>}

      <div className={`${styles.card} overflow-hidden`}>
        {loading ? (
          <StateBox role='status'>Đang tải danh sách đề thi…</StateBox>
        ) : exams.length === 0 ? (
          <StateBox>
            {loadError
              ? 'Chưa thể hiển thị danh sách đề thi.'
              : 'Bạn chưa có đề thi nào. Chọn “Tạo đề thi mới” để bắt đầu.'}
          </StateBox>
        ) : (
          <>
            <div className='hidden overflow-x-auto md:block'>
              <table className='w-full border-collapse text-left text-sm'>
                <thead className='border-b border-[#dcdcda] bg-[#f7f7f6]'>
                  <tr>
                    <th className={styles.th} scope='col'>Tên đề thi</th>
                    <th className={styles.th} scope='col'>Môn học</th>
                    <th className={`${styles.th} text-center`} scope='col'>Số câu</th>
                    <th className={`${styles.th} text-center`} scope='col'>Thời lượng</th>
                    <th className={styles.th} scope='col'>Trạng thái</th>
                    <th className={styles.th} scope='col'>Thao tác</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#ececea]'>
                  {exams.map((exam) => (
                    <tr key={exam._id} className='align-middle hover:bg-[#fafaf9]'>
                      <td className='max-w-xs break-words px-4 py-3 font-semibold'>{exam.title}</td>
                      <td className='max-w-[12rem] break-words px-4 py-3 text-[#3a3b42]'>{exam.subject}</td>
                      <td className='px-4 py-3 text-center'>{getCount(exam)}</td>
                      <td className='whitespace-nowrap px-4 py-3 text-center'>{exam.duration} phút</td>
                      <td className='px-4 py-3'>{statusBadge(exam)}</td>
                      <td className='px-4 py-3'>{renderActions(exam)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className='m-0 list-none space-y-3 p-3 md:hidden'>
              {exams.map((exam) => (
                <li key={exam._id} className='rounded-lg border border-[#dcdcda] p-4'>
                  <div className='flex items-start justify-between gap-3'>
                    <h2 className='m-0 break-words text-base font-semibold text-[#202127]' style={{ fontSize: '1rem', margin: 0, textAlign: 'left' }}>
                      {exam.title}
                    </h2>
                    {statusBadge(exam)}
                  </div>
                  <p className={`mt-2 break-words ${styles.muted}`}>{exam.subject}</p>
                  <p className={`mt-1 ${styles.muted}`}>
                    {getCount(exam)} câu · {exam.duration} phút
                  </p>
                  <div className='mt-4'>{renderActions(exam)}</div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
};

export default ExamList;
