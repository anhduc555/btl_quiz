import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

const formatDateTime = (value) =>
  value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

export default function ExamResultPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [submission, setSubmission] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get(`/submissions/${id}`)
      .then(({ data }) => {
        if (active) setSubmission(data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được kết quả.');
      });

    return () => {
      active = false;
    };
  }, [id]);

  const backLink =
    user?.role === 'teacher' ? (
      <Link to='/teacher/questions' className='text-sm font-medium text-[#951e34] hover:underline'>
        ← Quay lại quản lý
      </Link>
    ) : (
      <div className='flex items-center justify-center gap-6 pt-2'>
        <Link to='/exams' className='text-sm font-medium text-[#951e34] hover:underline'>
          ← Về danh sách đề
        </Link>
        <Link to='/submissions/history' className='text-sm font-medium !text-[#202127] hover:text-[#951e34] underline'>
          Xem lịch sử làm bài →
        </Link>
      </div>
    );

  if (error) {
    return (
      <div className='min-h-screen bg-[#f0f0ef] p-6 flex items-center justify-center'>
        <div className='max-w-md w-full bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4'>
          <p className='rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700'>{error}</p>
          {backLink}
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className='min-h-screen bg-[#f0f0ef] flex items-center justify-center'>
        <p className='text-sm font-medium !text-gray-600'>Đang tải kết quả bài làm...</p>
      </div>
    );
  }

  const submitted = submission.status === 'submitted';

  return (
    <div className='min-h-screen bg-[#f0f0ef] !text-[#202127] font-sans py-10 px-4'>
      <div className='mx-auto max-w-lg space-y-6'>
        <div className='text-center space-y-1'>
          <p className='text-xs font-bold text-[#951e34] uppercase tracking-wider'>Hệ thống thi trực tuyến</p>
          <h1 className='text-2xl font-bold !text-[#202127]'>Kết quả bài làm</h1>
        </div>

        <div className='rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm space-y-6'>
          <div className='space-y-1 border-b border-gray-100 pb-5'>
            <h2 className='text-xl font-bold !text-[#202127]'>{submission.exam?.title}</h2>
            {submission.exam?.subject && (
              <span className='inline-block text-xs font-semibold px-2.5 py-1 rounded bg-red-50 text-[#951e34] mt-1'>
                {submission.exam.subject}
              </span>
            )}
          </div>

          {submitted ? (
            <div className='py-2'>
              <div className='flex items-baseline justify-center gap-1'>
                <span className='text-6xl font-extrabold text-[#951e34] tracking-tight'>{submission.score}</span>
                <span className='text-lg font-medium !text-gray-400'>/ 10 điểm</span>
              </div>
              <p className='mt-3 text-base font-medium !text-[#202127] bg-gray-50 py-2 px-4 rounded-xl inline-block border border-gray-100'>
                Số câu trả lời đúng: <span className='font-bold text-[#951e34]'>{submission.correctCount}</span> / {submission.total} câu
              </p>
            </div>
          ) : (
            <div className='py-6 bg-amber-50 border border-amber-200 rounded-xl px-4'>
              <p className='text-sm font-medium text-amber-800'>Bài làm này chưa được nộp nên chưa được chấm điểm.</p>
            </div>
          )}

          <div className='border-t border-gray-100 pt-5 space-y-2 text-xs !text-gray-500 text-left bg-gray-50/50 p-4 rounded-xl'>
            <div className='flex justify-between'>
              <span>Thời gian bắt đầu:</span>
              <span className='font-medium !text-[#202127]'>{formatDateTime(submission.startedAt)}</span>
            </div>
            {submitted && (
              <div className='flex justify-between'>
                <span>Thời gian nộp bài:</span>
                <span className='font-medium !text-[#202127]'>{formatDateTime(submission.submittedAt)}</span>
              </div>
            )}
            {user?.role === 'teacher' && submission.user?.name && (
              <div className='flex justify-between pt-2 border-t border-gray-200'>
                <span>Thí sinh:</span>
                <span className='font-medium !text-[#202127]'>{submission.user.name} ({submission.user.email})</span>
              </div>
            )}
          </div>
        </div>

        {backLink}
      </div>
    </div>
  );
}