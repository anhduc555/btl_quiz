import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createExam } from '../services/examService';
import { getQuestions } from '../services/questionService'; // Gọi API lấy câu hỏi thật

const ExamForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 60,
    questions: [], // Mảng này sẽ chứa ID của các câu hỏi được tick chọn
    status: 'draft'
  });
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tự động kéo Ngân hàng câu hỏi từ DB về khi mở trang
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await getQuestions();
        // TV-A trả về dạng { items, total, page }
        setAvailableQuestions(res.data.items || res.data || []);
      } catch (error) {
        console.error('Lỗi khi tải câu hỏi:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  // Xử lý khi tick/bỏ tick checkbox
  const handleCheckboxChange = (questionId) => {
    setFormData((prev) => {
      const isSelected = prev.questions.includes(questionId);
      if (isSelected) {
        return { ...prev, questions: prev.questions.filter(id => id !== questionId) };
      } else {
        return { ...prev, questions: [...prev.questions, questionId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      alert('Vui lòng chọn ít nhất 1 câu hỏi cho đề thi!');
      return;
    }
    
    try {
      await createExam(formData);
      alert('Tạo đề thi thành công!');
      navigate('/teacher/exams'); // Quay về trang danh sách
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || 'Không thể tạo đề thi'));
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto text-white">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-600 pb-2">Tạo Đề Thi HSA Mới</h2>
      <form onSubmit={handleSubmit} className="space-y-4 bg-gray-800 p-6 rounded-lg shadow-lg">
        <div>
          <label className="block mb-1">Tên đề thi</label>
          <input type="text" className="w-full p-2 bg-gray-700 rounded" required 
            value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="VD: Đề thi thử HSA lần 1..." />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block mb-1">Môn học</label>
            <input type="text" className="w-full p-2 bg-gray-700 rounded" required 
              value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
          </div>
          <div className="flex-1">
            <label className="block mb-1">Thời gian (phút)</label>
            <input type="number" className="w-full p-2 bg-gray-700 rounded" required min="1"
              value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} />
          </div>
        </div>

        {/* Khu vực danh sách checkbox câu hỏi thật */}
        <div>
          <label className="block mb-2 font-bold text-lg border-b border-gray-600 pb-2 mt-4">
            Chọn câu hỏi từ Ngân hàng (Đã chọn {formData.questions.length})
          </label>
          {loading ? (
            <p className="text-gray-400">Đang tải ngân hàng câu hỏi...</p>
          ) : availableQuestions.length === 0 ? (
            <p className="text-red-400">Ngân hàng câu hỏi đang trống. Hãy thêm câu hỏi trước!</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto p-3 bg-gray-900 rounded border border-gray-700">
              {availableQuestions.map((q, index) => (
                <label key={q._id} className="flex items-start gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer transition">
                  <input 
                    type="checkbox" 
                    className="mt-1 w-4 h-4 cursor-pointer"
                    checked={formData.questions.includes(q._id)}
                    onChange={() => handleCheckboxChange(q._id)}
                  />
                  <div>
                    <p className="font-medium text-gray-200">Câu {index + 1}: {q.content}</p>
                    <p className="text-sm text-gray-400">Môn: {q.subject}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded font-bold transition mt-4">
          + Lưu Đề Thi
        </button>
      </form>
    </div>
  );
};

export default ExamForm;