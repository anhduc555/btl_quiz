import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllExams } from '../services/examService';

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await getAllExams();
        setExams(response.data);
      } catch (error) {
        console.error('Lỗi khi tải danh sách đề thi:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  if (loading) return <div className="p-4 text-center">Đang tải dữ liệu...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Danh sách Đề thi</h2>
        <Link 
          to="/exams/create" 
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >


          + Tạo đề thi mới


          
        </Link>
      </div>

      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-3">Tên đề thi</th>
              <th className="p-3">Môn học</th>
              <th className="p-3">Thời gian (phút)</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {exams.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-500">Chưa có đề thi nào</td>
              </tr>
            ) : (
              exams.map((exam) => (
                <tr key={exam._id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{exam.title}</td>
                  <td className="p-3">{exam.subject}</td>
                  <td className="p-3">{exam.duration}</td>
                  <td className="p-3 capitalize">{exam.status}</td>
                  <td className="p-3 text-center">
                    <Link to={`/exams/${exam._id}`} className="text-blue-500 hover:underline">Xem</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExamList;