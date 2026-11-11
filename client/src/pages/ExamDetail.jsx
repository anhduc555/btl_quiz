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
        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2 text-center">
          Danh sách câu hỏi ({exam.questions.length} câu)
        </h3>
        
        {exam.questions.length === 0 ? (
          <p className="text-gray-400 italic text-center">Đề thi này chưa có câu hỏi nào.</p>
        ) : (
          <div className="space-y-4">
            {exam.questions.map((q, index) => (
              <div key={q._id} className="bg-gray-700 p-4 rounded-lg shadow">
                <p className="font-bold text-lg mb-3">Câu {index + 1}: {q.content}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {q.options.map((opt, i) => (
                    <div 
                      key={i} 
                      /* SỬA CHỖ NÀY: Dùng i === q.correctIndex theo đúng schema của TV-A */
                      className={`p-3 rounded-md border transition-all ${
                        i === q.correctIndex 
                          ? 'border-green-500 bg-green-900/40 text-green-400 font-bold shadow-[0_0_8px_rgba(34,197,94,0.3)]' 
                          : 'border-gray-600 bg-gray-800'
                      }`}
                    >
                      {['A', 'B', 'C', 'D'][i]}. {opt}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <div className="mt-4 p-3 bg-gray-800 border-l-4 border-blue-500 rounded text-sm text-gray-300">
                    <strong className="text-blue-400">Lời giải:</strong> {q.explanation}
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