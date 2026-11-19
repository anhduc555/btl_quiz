import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

const StudentExamListPage = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Hàm kiểm tra và lấy tên thật từ nhiều nguồn để không bao giờ bị sót
  const getDisplayName = () => {
    if (user?.name) return user.name;
    
    // Kiểm tra trong localStorage nếu có lưu tên hoặc object user
    const localName = localStorage.getItem('userName');
    if (localName) return localName;

    try {
      const localUser = JSON.parse(localStorage.getItem('user'));
      if (localUser?.name) return localUser.name;
    } catch (e) {
      // Bỏ qua lỗi parse JSON nếu có
    }

    return 'Học sinh'; // Giá trị mặc định cuối cùng nếu không tìm thấy gì
  };

  useEffect(() => {
    const fetchStudentExams = async () => {
      try {
        setLoading(true);
        const res = await api.get('/exams');
        const allExams = res.data.items || res.data || [];
        const publishedExams = allExams.filter(exam => exam.status === 'published');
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
    <div className="min-h-screen bg-[#f0f0ef] text-[#202127] font-sans">
      {/* Header hệ thống */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-[#951e34] text-white font-bold p-2 rounded flex items-center justify-center w-10 h-10">
            Đ
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight !text-[#202127]">Hệ thống thi trực tuyến</h1>
            <p className="text-xs !text-gray-500">Khoa Công nghệ thông tin</p>
          </div>
        </div>

        {/* PHẦN HIỂN THỊ TÊN THẬT */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium !text-[#202127]">
            {getDisplayName()}
          </span>
          <div className="w-2 h-2 rounded-full bg-black"></div>
        </div>
      </header>

      {/* Nội dung chính phía dưới giữ nguyên... */}

      {/* Nội dung chính */}
      {/* Nội dung chính */}
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-xs font-bold text-[#951e34] uppercase tracking-wider mb-1">Khu vực học sinh</p>
          <h2 className="text-2xl font-bold !text-[#202127]">Đề thi của tôi</h2>
          <p className="text-sm !text-gray-600 mt-1">Chọn một đề thi để bắt đầu. Chúc bạn làm bài thật tốt!</p>
        </div>
        <Link 
          to="/student/history" 
          className="bg-white border border-gray-300 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg shadow-sm flex items-center gap-2 transition !text-[#202127]"
        >
          Lịch sử làm bài ↗
        </Link>
      </div>

        {/* Thẻ thống kê minh họa */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 mb-1 font-medium">Đề đang mở</p>
            <p className="text-2xl font-bold">{exams.length < 10 ? `0${exams.length}` : exams.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 mb-1 font-medium">Bài đã hoàn thành</p>
            <p className="text-2xl font-bold">12</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 mb-1 font-medium">Điểm trung bình</p>
            <p className="text-2xl font-bold">8.4 <span className="text-xs text-gray-400 font-normal">/10</span></p>
          </div>
        </div>

        {/* Trạng thái Loading / Error / Empty */}
        {loading && <p className="text-center py-10 text-gray-500">Đang tải danh sách đề thi...</p>}
        {error && <p className="text-center py-10 text-red-600">{error}</p>}

        {!loading && !error && exams.length === 0 && (
          <div className="bg-white rounded-xl p-10 text-center border border-gray-200 shadow-sm">
            <p className="text-gray-500 italic">Hiện tại chưa có đề thi nào được xuất bản.</p>
          </div>
        )}

        {/* Danh sách các card đề thi */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {exams.map((exam) => (
            <div key={exam._id} className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div className="w-8 h-8 rounded bg-red-50 flex items-center justify-center text-[#951e34] font-bold text-xs">
                    📝
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-green-50 text-green-700">
                    Đang mở
                  </span>
                </div>
                <p className="text-xs text-gray-500 font-medium mb-1">{exam.subject}</p>
                <h3 className="text-lg font-bold text-[#202127] mb-4">{exam.title}</h3>
                
                <div className="flex items-center gap-6 text-xs text-gray-600 border-t border-gray-100 pt-4 mb-6">
                  <span>📖 {exam.questionCount || 0} câu</span>
                  <span>⏱ {exam.duration} phút</span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/student/exam/${exam._id}`)}
                className="w-full text-left text-sm font-semibold text-[#951e34] hover:text-red-800 flex items-center gap-2 pt-2 transition"
              >
                Vào thi →
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default StudentExamListPage;