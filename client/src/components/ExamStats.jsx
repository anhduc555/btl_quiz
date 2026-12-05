import { useEffect, useState } from 'react';
import api from '../services/api';
import ErrorState from './ui/ErrorState';
import LoadingState from './ui/LoadingState';

function StatCard({ label, value }) {
  return (
    <div className='rounded-md border border-line-soft bg-surface p-4 shadow-card'>
      <p className='text-ui-caption text-ink-muted'>{label}</p>
      <p className='mt-1 text-ui-title-sm font-semibold text-ink'>{value}</p>
    </div>
  );
}

export default function ExamStats({ examId }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    api.get(`/submissions/exam/${examId}/stats`)
      .then(({ data }) => {
        if (!active) return;
        setStats(data);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Không tải được thống kê.');
      });

    return () => { active = false; };
  }, [examId, reloadKey]);

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => { setError(''); setStats(null); setReloadKey((key) => key + 1); }}
      />
    );
  }
  if (!stats) return <LoadingState label='Đang tải thống kê…' />;

  if (stats.attempts === 0) {
    return <p className='text-ui-body text-ink-muted'>Chưa có sinh viên nào nộp bài đề này.</p>;
  }

  const passRate = Math.round((stats.passed / stats.attempts) * 100);

  return (
    <section className='space-y-3' aria-label='Thống kê kết quả'>
      <h2 className='text-ui-title-sm font-semibold text-ink'>Thống kê kết quả</h2>
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-5'>
        <StatCard label='Số lượt làm' value={stats.attempts} />
        <StatCard label='Điểm trung bình' value={stats.average} />
        <StatCard label='Điểm cao nhất' value={stats.highest} />
        <StatCard label='Điểm thấp nhất' value={stats.lowest} />
        <StatCard label={`Đạt (từ ${stats.passScore} điểm)`} value={`${stats.passed} (${passRate}%)`} />
      </div>
    </section>
  );
}