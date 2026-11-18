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
    if (!window.confirm('Xóa bài làm này? Hành động này sẽ xóa lịch sử bài làm.')) return;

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
    <div className='min-h-screen bg-[#f0f0ef] !text-[#202127] font-sans py-10 px-4'>
      <div className='mx-auto max-w-4xl space-y-6'>
        {/* Header trang lịch sử */}
        <div className='flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm'>
          <div>
            <p className='text-xs font-bold text-[#951e34] uppercase tracking-wider mb-1'>Khu vực học sinh</p>
            <h1 className='text-2xl font-bold !text-[#202127]'>Lịch sử làm bài</h1>
            <p className='text-sm !text-gray-500 mt-0.5'>Xem lại kết quả các bài thi và các phiên làm bài trước đó.</p>
          </div>
          <Link
            to='/exams'
            className='px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-semibold !text-[#202127] transition flex items-center gap-2'
          >
            ← Về danh sách đề
          </Link>
        </div>

        {error && (
          <div className='rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700'>
            {error}
          </div>
        )}

        {loading && (
          <div className='bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm'>
            <p className='text-sm font-medium !text-gray-500'>Đang tải lịch sử làm bài...</p>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className='bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm space-y-3'>
            <p className='text-base font-medium !text-gray-600'>Bạn chưa làm đề thi nào.</p>
            <div>
              <Link
                to='/exams'
                className='inline-block px-5 py-2.5 rounded-xl bg-[#951e34] text-white text-sm font-bold hover:bg-[#7a182a] shadow-sm transition'
              >
                Khám phá danh sách đề thi →
              </Link>
            </div>
          </div>
        )}

        {/* Danh sách các item lịch sử */}
        <div className='space-y-4'>
          {items.map((item) => {
            const submitted = item.status === 'submitted';
            const resumable = !submitted && item._id === activeSubmissionId;

            return (
              <div
                key={item._id}
                className='flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition'
              >
                <div className='space-y-1.5'>
                  <div className='flex items-center gap-2.5'>
                    <h2 className='font-bold text-base !text-[#202127]'>{item.exam?.title || 'Đề đã bị xóa'}</h2>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        submitted
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {submitted ? 'Đã nộp bài' : 'Đang làm dở'}
                    </span>
                  </div>

                  <p className='text-xs !text-gray-500 flex items-center gap-2'>
                    {item.exam?.subject && <span className='font-medium text-[#951e34]'>{item.exam.subject}</span>}
                    {item.exam?.subject && <span>·</span>}
                    <span>{formatDateTime(item.submittedAt || item.startedAt)}</span>
                  </p>

                  <div className='pt-1'>
                    {submitted ? (
                      <span className='text-sm font-bold text-[#951e34] bg-red-50 px-3 py-1 rounded-lg inline-block border border-red-100'>
                        Điểm: {item.score} / 10 (Đúng {item.correctCount}/{item.total} câu)
                      </span>
                    ) : (
                      <span className='text-sm font-medium text-amber-800'>
                        Phiên làm bài chưa hoàn tất (chưa nộp)
                      </span>
                    )}
                  </div>
                </div>

                <div className='flex items-center gap-3 text-sm'>
                  {submitted && (
                    <Link
                      to={`/submissions/${item._id}`}
                      className='px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold !text-[#202127] transition'
                    >
                      Xem kết quả
                    </Link>
                  )}
                  {resumable && item.exam?._id && (
                    <Link
                      to={`/exams/${item.exam._id}/take`}
                      className='px-4 py-2 rounded-xl bg-[#951e34] text-white font-bold hover:bg-[#7a182a] shadow-sm transition'
                    >
                      Tiếp tục làm →
                    </Link>
                  )}
                  <button
                    type='button'
                    disabled={deletingId === item._id}
                    onClick={() => handleDelete(item)}
                    className='px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-medium disabled:opacity-50 transition'
                  >
                    {deletingId === item._id ? 'Đang xóa...' : 'Xóa'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}