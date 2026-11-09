import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api'; // Dùng api mặc định để gọi thẳng

const ExamDetail = () => {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExamDetail = async () => {
      try {
        const response = await api.get(`/exams/${id}`);
        setExam(response.data);
      } catch (error) {
        console.error('Lỗi khi lấy chi tiết đề thi:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExamDetail();
  }, [id]);

  if (loading) return <div className="text-center text-white mt-10">Đang tải dữ liệu...</div>;
  if (!exam) return <div className="text-center text-red-500 mt-10">Không tìm thấy đề thi!</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto text-white">
      <div className="mb-6">
        <Link to="/teacher/exams" className="text-blue-400 hover:underline">
          &larr; Quay lại danh sách
        </Link>
      </div>
      
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-6 text-center border-b-4 border-blue-500">
        <h2 className="text-3xl font-bold mb-2">{exam.title}</h2>
        <p className="text-gray-300"><strong>Môn học:</strong> {exam.subject} | <strong>Thời gian:</strong> {exam.duration} phút</p>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2">
          Danh sách câu hỏi ({exam.questions.length} câu)
        </h3>
        
        {exam.questions.length === 0 ? (
          <p className="text-gray-400 italic">Đề thi này chưa có câu hỏi nào.</p>
        ) : (
          <div className="space-y-4">
            {exam.questions.map((q, index) => (
              <div key={q._id} className="bg-gray-700 p-4 rounded-lg">
                <p className="font-bold text-lg mb-3">Câu {index + 1}: {q.content}</p>
                <div className="grid grid-cols-2 gap-3">
                  {q.options.map((opt, i) => (
                    <div key={i} className={`p-2 rounded border ${opt === q.correctAnswer ? 'border-green-500 bg-green-900/30 text-green-300' : 'border-gray-600'}`}>
                      {['A', 'B', 'C', 'D'][i]}. {opt}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <div className="mt-3 p-2 bg-gray-800 rounded text-sm text-gray-400">
                    <strong>Lời giải:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamDetail;