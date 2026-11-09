import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExams } from '../services/examService';

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tự động gọi API lấy danh sách đề thi khi vào trang
  useEffect(() => {
    const fetchExams = async () => {
      try {
        setLoading(true);
        const res = await getExams();
        // LẤY MẢNG TỪ res.data.items THEO CHUẨN API
        setExams(res.data.items || res.data || []); 
      } catch (error) {
        console.error('Lỗi khi tải danh sách đề thi:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  
  return (
    <div className="p-6 max-w-5xl mx-auto text-white">
      <h2 className="text-2xl font-bold mb-4 text-center">Danh sách Đề thi</h2>
      <div className="text-center mb-6">
        <Link to="/teacher/exams/create" className="text-blue-400 hover:underline text-lg">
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
                <th className="p-3">Thời gian (phút)</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {exams.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-gray-400 italic">
                    Chưa có đề thi nào
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr key={exam._id} className="border-b border-gray-700 hover:bg-gray-700 transition">
                    <td className="p-3 font-medium">{exam.title}</td>
                    <td className="p-3">{exam.subject}</td>
                    <td className="p-3">{exam.duration}</td>
                    <td className="p-3 capitalize">{exam.status}</td>
                    <td className="p-3">
                      <Link to={`/teacher/exams/${exam._id}`} className="text-blue-400 hover:text-blue-300 hover:underline">
                        Xem chi tiết
                      </Link>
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