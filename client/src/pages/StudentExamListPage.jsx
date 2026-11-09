import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function StudentExamListPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/exams')
      .then(({ data }) => {
        if (active) setExams(Array.isArray(data.items) ? data.items : []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được danh sách đề thi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-900'>Đề thi</h1>
        <Link to='/submissions/history' className='text-sm font-medium text-indigo-600 hover:underline'>
          Lịch sử làm bài
        </Link>
      </div>

      {loading && <p>Đang tải...</p>}
      {error && <p className='rounded bg-red-50 p-3 text-red-700'>{error}</p>}
      {!loading && !error && exams.length === 0 && <p>Hiện chưa có đề thi nào.</p>}

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {exams.map((exam) => (
          <div key={exam._id} className='flex flex-col justify-between rounded-lg border border-slate-200 p-4 shadow-sm'>
            <div>
              <h2 className='text-lg font-semibold text-slate-900'>{exam.title}</h2>
              <p className='text-sm text-slate-600'>Môn: {exam.subject}</p>
              <p className='text-sm text-slate-600'>
                {exam.questionCount} câu · {exam.duration} phút
              </p>
            </div>
            <Link
              to={`/exams/${exam._id}/take`}
              className='mt-4 inline-block rounded bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-indigo-700'
            >
              Làm bài
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
