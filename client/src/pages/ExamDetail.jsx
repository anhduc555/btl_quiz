import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api'; // Dùng api mặc định để gọi thẳng
import { styles } from '../components/teacher/styles';
import { Badge, Notice, PageHeader, StateBox } from '../components/teacher/ui';

const LETTERS = ['A', 'B', 'C', 'D'];

const ExamDetail = () => {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { status, message }
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get(`/exams/${id}`)
      .then((response) => {
        if (!active) return;
        setExam(response.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setExam(null);
        setError({ status: err.response?.status, message: err.response?.data?.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  const backLink = (
    <Link className={`${styles.link} text-sm`} to='/teacher/exams'>
      ← Quay lại danh sách
    </Link>
  );

  if (loading) {
    return (
      <section className={`${styles.page} max-w-4xl`}>
        {backLink}
        <div className={`${styles.card} mt-4`}>
          <StateBox role='status'>Đang tải chi tiết đề thi…</StateBox>
        </div>
      </section>
    );
  }

  if (error || !exam) {
    const status = error?.status;
    const text =
      status === 404
        ? 'Không tìm thấy đề thi.'
        : status === 403
          ? error.message || 'Bạn không có quyền truy cập đề thi này.'
          : error?.message || 'Không tải được chi tiết đề thi. Vui lòng thử lại.';

    return (
      <section className={`${styles.page} max-w-4xl`}>
        {backLink}
        <div className='mt-4'>
          <Notice onAction={status === 404 || status === 403 ? undefined : handleRetry}>{text}</Notice>
        </div>
      </section>
    );
  }

  const questions = exam.questions || [];
  const isDraft = exam.status === 'draft';

  return (
    <section className={`${styles.page} max-w-4xl`} aria-labelledby='exam-detail-title'>
      {backLink}
      <div className='mt-4'>
        <PageHeader
          title={<span id='exam-detail-title' className='break-words'>{exam.title}</span>}
          description={
            <span className='flex flex-wrap items-center gap-x-3 gap-y-1'>
              <span>Môn học: {exam.subject}</span>
              <span>Thời gian: {exam.duration} phút</span>
              <Badge tone={isDraft ? 'draft' : 'published'}>{isDraft ? 'Nháp' : 'Đã xuất bản'}</Badge>
            </span>
          }
          actions={
            isDraft && (
              <Link className={styles.btnPrimary} to={`/teacher/exams/edit/${exam._id}`}>
                Sửa đề thi
              </Link>
            )
          }
        />
      </div>

      <h2 className='mb-3 border-b border-[#dcdcda] pb-2 text-lg font-semibold text-[#202127]' style={{ fontSize: '1.125rem', textAlign: 'left', margin: '0 0 0.75rem' }}>
        Danh sách câu hỏi ({questions.length} câu)
      </h2>

      {questions.length === 0 ? (
        <div className={styles.card}>
          <StateBox>Đề thi này chưa có câu hỏi nào.</StateBox>
        </div>
      ) : (
        <ol className='m-0 list-none space-y-4 p-0'>
          {questions.map((q, index) => (
            <li key={q._id} className={`${styles.card} p-4`}>
              <p className='mb-3 break-words font-semibold text-[#202127]'>
                <span className='mr-1 text-[#951e34]'>Câu {index + 1}.</span>
                {q.content}
              </p>
              <ul className='m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2'>
                {(q.options || []).map((opt, i) => {
                  const correct = i === q.correctIndex;
                  return (
                    <li
                      key={i}
                      className={`break-words rounded-lg border px-3 py-2 text-sm ${
                        correct
                          ? 'border-[#4a9a62] bg-[#eef7f0] font-semibold text-[#245c35]'
                          : 'border-[#dcdcda] bg-white text-[#202127]'
                      }`}
                    >
                      {LETTERS[i]}. {opt}
                      {correct && <span className='ml-2 text-xs font-semibold'>(Đáp án đúng)</span>}
                    </li>
                  );
                })}
              </ul>
              {q.explanation && (
                <p className='mt-3 break-words rounded-lg border-l-4 border-[#951e34] bg-[#f7f7f6] px-3 py-2 text-sm text-[#3a3b42]'>
                  <strong className='text-[#951e34]'>Lời giải:</strong> {q.explanation}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default ExamDetail;
