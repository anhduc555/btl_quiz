import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// SỬA CHỖ NÀY: Import thêm publishExam và deleteExam từ service thay vì dùng axios localhost
import { getExams, publishExam, deleteExam } from '../services/examService'; 

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        setLoading(true);
        const res = await getExams();
        setExams(res.data.items || res.data || []); 
      } catch (error) {
        console.error('Lỗi khi tải danh sách đề thi:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, []); // Hàm nằm gọn bên trong, Lint sẽ hết báo lỗi ngay lập tức

  const handlePublish = async (examId) => {
    if (window.confirm('Bạn có chắc chắn muốn xuất bản đề thi này? Học sinh sẽ có thể thấy và làm bài.')) {
      try {
        // SỬA CHỖ NÀY: Dùng hàm publishExam từ service chung của nhóm
        await publishExam(examId);
        
        alert('Đã xuất bản đề thi thành công!');
        setExams(exams.map(exam => 
          exam._id === examId ? { ...exam, status: 'published' } : exam
        ));
      } catch (error) {
        console.error('Lỗi khi xuất bản:', error);
        alert('Có lỗi xảy ra khi xuất bản đề thi. Vui lòng thử lại.');
      }
    }
  };

  const handleDelete = async (examId) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đề thi này không?')) {
      try {
        // SỬA CHỖ NÀY: Dùng hàm deleteExam từ service chung của nhóm
        await deleteExam(examId);
        
        alert('Đã xóa đề thi thành công!');
        setExams(exams.filter(exam => exam._id !== examId));
      } catch (error) {
        console.error('Lỗi khi xóa:', error);
        if (error.response?.status === 409) {
          alert('Không thể xóa đề thi đã có học sinh làm bài!');
        } else {
          alert('Có lỗi xảy ra khi xóa đề thi. Không đủ quyền hoặc lỗi server.');
        }
      }
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto text-white">
      <h2 className="text-2xl font-bold mb-4 text-center">Danh sách Đề thi</h2>
      <div className="text-center mb-6">
        <Link to="/teacher/exams/create" className="text-blue-400 hover:underline text-lg font-semibold">
          + Tạo đề thi mới
        </Link>
      </div>
      
      {loading ? (
        <p className="text-center text-gray-400">Đang tải dữ liệu...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-gray-800 rounded-lg overflow-hidden shadow-lg">
            <thead className="bg-gray-700">
              <tr className="border-b border-gray-600">
                <th className="p-3">Tên đề thi</th>
                <th className="p-3">Môn học</th>
                <th className="p-3 text-center">Số câu hỏi</th>
                <th className="p-3 text-center">Thời gian</th>
                <th className="p-3 text-center">Trạng thái</th>
                <th className="p-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {exams.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-gray-400 italic">
                    Chưa có đề thi nào
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr key={exam._id} className="border-b border-gray-700 hover:bg-gray-700 transition">
                    <td className="p-3 font-medium">{exam.title}</td>
                    <td className="p-3">{exam.subject}</td>
                    <td className="p-3 text-center text-blue-300 font-bold">{exam.questionCount || 0}</td>
                    <td className="p-3 text-center">{exam.duration} phút</td>
                    <td className="p-3 text-center capitalize">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${exam.status === 'published' ? 'bg-green-600 text-white' : 'bg-gray-500 text-gray-200'}`}>
                        {exam.status === 'published' ? 'Đã xuất bản' : 'Nháp'}
                      </span>
                    </td>
                    <td className="p-3 text-center flex justify-center items-center gap-2">
                      <Link to={`/teacher/exams/${exam._id}`} className="text-blue-400 hover:text-blue-300 hover:underline font-medium px-2 py-1">
                        Xem
                      </Link>
                      
                      {/* SỬA CHỖ NÀY: Thêm nút Sửa (chỉ hiện khi là bản nháp) */}
                      {exam.status === 'draft' && (
                        <Link to={`/teacher/exams/edit/${exam._id}`} className="text-yellow-400 hover:text-yellow-300 hover:underline font-medium px-2 py-1">
                          Sửa
                        </Link>
                      )}
                      
                      {exam.status === 'draft' && (
                        <button 
                          onClick={() => handlePublish(exam._id)} 
                          className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-sm transition shadow"
                        >
                          Xuất bản
                        </button>
                      )}

                      <button 
                        onClick={() => handleDelete(exam._id)} 
                        className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded text-sm transition shadow"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ExamList;