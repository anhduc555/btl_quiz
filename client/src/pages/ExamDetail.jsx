import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getExamById } from '../services/examService';

const ExamDetail = () => {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const response = await getExamById(id);
        setExam(response.data);
      } catch (error) {
        console.error('Lỗi khi tải chi tiết đề thi:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExam();
  }, [id]);

  if (loading) return <div className="p-6 text-white">Đang tải dữ liệu...</div>;
  if (!exam) return <div className="p-6 text-red-500">Không tìm thấy đề thi!</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto text-white">
      <div className="mb-4">
        <Link to="/teacher/exams" className="text-blue-400 hover:underline">← Quay lại danh sách</Link>
      </div>
      <h2 className="text-3xl font-bold mb-2">{exam.title}</h2>
      <div className="mb-6 text-gray-300">
        <p><strong>Môn học:</strong> {exam.subject}</p>
        <p><strong>Thời gian:</strong> {exam.duration} phút</p>
        <p><strong>Trạng thái:</strong> <span className="capitalize">{exam.status}</span></p>
      </div>
      
      <h3 className="text-xl font-semibold mb-3 border-b border-gray-600 pb-2">
        Danh sách câu hỏi ({exam.questions?.length || 0} câu)
      </h3>
      <div className="space-y-4">
        {exam.questions?.map((q, index) => (
          <div key={q._id} className="p-4 border border-gray-600 rounded bg-gray-800">
            <p className="font-medium">Câu {index + 1}: {q.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExamDetail;