import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const StudentExamListPage = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudentExams = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get('/exams');
        const allExams = res.data.items || res.data || [];
        const publishedExams = allExams.filter((exam) => exam.status === 'published');
        setExams(publishedExams);
      } catch (err) {
        console.error('Lỗi khi tải danh sách đề thi:', err);
        setError('Không thể tải danh sách đề thi. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentExams();
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 !text-[#202127]">
      {/* Tiêu đề trang và nút xem lịch sử */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#951e34]">
            Khu vực học sinh
          </p>
          <h1 className="text-2xl font-bold !text-[#202127]">Đề thi của tôi</h1>
          <p className="mt-1 text-sm !text-gray-600">
            Chọn một đề thi đã xuất bản để bắt đầu. Chúc bạn làm bài thật tốt!
          </p>
        </div>

        <Link
          to="/submissions/history"
          className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium !text-[#202127] shadow-sm transition hover:bg-gray-50"
        >
          Lịch sử làm bài ↗
        </Link>
      </div>

      {/* Trạng thái Loading / Error / Empty */}
      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm !text-gray-500">Đang tải danh sách đề thi...</p>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && exams.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <p className="italic !text-gray-500">Hiện tại chưa có đề thi nào được xuất bản.</p>
        </div>
      )}

      {/* Danh sách các card đề thi */}
      {!loading && !error && exams.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {exams.map((exam) => (
            <div
              key={exam._id}
              className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-red-50 text-xs font-bold text-[#951e34]">
                    📝
                  </div>
                  <span className="rounded bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                    Đã xuất bản
                  </span>
                </div>

                <p className="mb-1 text-xs font-medium !text-gray-500">{exam.subject}</p>
                <h2 className="mb-4 text-lg font-bold !text-[#202127]">{exam.title}</h2>

                <div className="mb-6 flex items-center gap-6 border-t border-gray-100 pt-4 text-xs !text-gray-600">
                  <span>📖 {exam.questionCount ?? 0} câu</span>
                  <span>⏱ {exam.duration} phút</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/exams/${exam._id}/take`)}
                className="flex w-full items-center gap-2 pt-2 text-left text-sm font-semibold text-[#951e34] transition hover:text-red-800"
              >
                Vào thi →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentExamListPage;