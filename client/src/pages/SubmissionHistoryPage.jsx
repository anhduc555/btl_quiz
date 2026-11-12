import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useExamStore } from '../store/examStore';

const formatDateTime = (value) =>
  value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

export default function SubmissionHistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  // Phiên đang làm dở còn lưu trong trình duyệt (nếu có)
  const activeSubmissionId = useExamStore((s) => s.submissionId);

  useEffect(() => {
    let active = true;

    api
      .get('/submissions/my')
      .then(({ data }) => {
        if (active) setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được lịch sử làm bài.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (item) => {
    if (!window.confirm('Xóa bài làm này? Bạn sẽ có thể làm lại đề này từ đầu.')) return;

    setDeletingId(item._id);
    setError('');
    try {
      await api.delete(`/submissions/${item._id}`);
      setItems((list) => list.filter((s) => s._id !== item._id));
      if (item._id === useExamStore.getState().submissionId) useExamStore.getState().reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Không xóa được bài làm.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-900'>Lịch sử làm bài</h1>
        <Link to='/exams' className='text-sm font-medium text-indigo-600 hover:underline'>
          Danh sách đề
        </Link>
      </div>

      {loading && <p>Đang tải...</p>}
      {error && <p className='rounded bg-red-50 p-3 text-red-700'>{error}</p>}
      {!loading && !error && items.length === 0 && <p>Bạn chưa làm đề nào.</p>}

      <div className='space-y-3'>
        {items.map((item) => {
          const submitted = item.status === 'submitted';
          const resumable = !submitted && item._id === activeSubmissionId;

          return (
            <div
              key={item._id}
              className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4'
            >
              <div>
                <p className='font-semibold text-slate-900'>{item.exam?.title || 'Đề đã bị xóa'}</p>
                <p className='text-sm text-slate-500'>
                  {item.exam?.subject ? `${item.exam.subject} · ` : ''}
                  {formatDateTime(item.submittedAt || item.startedAt)}
                </p>
                <p className='text-sm text-slate-700'>
                  {submitted
                    ? `Điểm ${item.score}/10 · Đúng ${item.correctCount}/${item.total}`
                    : 'Đang làm dở (chưa nộp)'}
                </p>
              </div>

              <div className='flex items-center gap-3 text-sm'>
                {submitted && (
                  <Link to={`/submissions/${item._id}`} className='text-indigo-600 hover:underline'>
                    Xem kết quả
                  </Link>
                )}
                {resumable && (
                  <Link to={`/exams/${item.exam._id}/take`} className='text-indigo-600 hover:underline'>
                    Tiếp tục làm
                  </Link>
                )}
                <button
                  type='button'
                  disabled={deletingId === item._id}
                  onClick={() => handleDelete(item)}
                  className='text-red-600 hover:underline disabled:opacity-50'
                >
                  Xóa
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
