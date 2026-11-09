import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
    user.role === 'teacher' ? (
      <Link to='/teacher/questions' className='text-indigo-600 hover:underline'>
        Quay lại
      </Link>
    ) : (
      <div className='flex gap-4'>
        <Link to='/exams' className='text-indigo-600 hover:underline'>
          Danh sách đề
        </Link>
        <Link to='/submissions/history' className='text-indigo-600 hover:underline'>
          Lịch sử làm bài
        </Link>
      </div>
    );

  if (error) {
    return (
      <div className='space-y-3'>
        <p className='rounded bg-red-50 p-3 text-red-700'>{error}</p>
        {backLink}
      </div>
    );
  }

  if (!submission) return <p>Đang tải kết quả...</p>;

  const submitted = submission.status === 'submitted';

  return (
    <div className='mx-auto max-w-xl space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-900'>Kết quả bài làm</h1>

      <div className='rounded-lg border border-slate-200 p-6 text-center shadow-sm'>
        <p className='text-slate-600'>{submission.exam?.title}</p>
        {submission.exam?.subject && <p className='text-sm text-slate-500'>Môn: {submission.exam.subject}</p>}

        {submitted ? (
          <>
            <p className='mt-4 text-6xl font-bold text-indigo-600'>{submission.score}</p>
            <p className='text-slate-500'>/ 10 điểm</p>
            <p className='mt-4 text-lg text-slate-900'>
              Đúng {submission.correctCount}/{submission.total} câu
            </p>
          </>
        ) : (
          <p className='mt-4 text-slate-700'>Bài làm này chưa được nộp nên chưa có điểm.</p>
        )}

        <div className='mt-4 text-sm text-slate-500'>
          <p>Bắt đầu: {formatDateTime(submission.startedAt)}</p>
          {submitted && <p>Nộp bài: {formatDateTime(submission.submittedAt)}</p>}
          {user.role === 'teacher' && submission.user?.name && (
            <p>
              Học sinh: {submission.user.name} ({submission.user.email})
            </p>
          )}
        </div>
      </div>

      {backLink}
    </div>
  );
}
