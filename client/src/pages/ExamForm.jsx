import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createExam } from '../services/examService';
import api from '../services/api'; // Import để gọi thử API lấy câu hỏi

const ExamForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: '',
    status: 'nháp',
    questions: []
  });
  const [availableQuestions, setAvailableQuestions] = useState([]);

  useEffect(() => {
    // Lấy câu hỏi từ Database để hiển thị ra checkbox
    const fetchQuestions = async () => {
      try {
        const res = await api.get('/questions');
        setAvailableQuestions(res.data);
      } catch (error) {
        console.log('Chưa có câu hỏi trong DB:', error);
        // Dữ liệu giả lập để bạn test UI checkbox khi TV-A chưa làm xong phần câu hỏi
        setAvailableQuestions([
          { _id: '60d5ec49f1b2c8b1f8e3e1a1', content: 'Câu 1: React là thư viện của công ty nào?' },
          { _id: '60d5ec49f1b2c8b1f8e3e1a2', content: 'Câu 2: MongoDB thuộc loại CSDL nào?' }
        ]);
      }
    };
    fetchQuestions();
  }, []);

  const handleCheckboxChange = (id) => {
    setFormData((prev) => {
      const isSelected = prev.questions.includes(id);
      if (isSelected) {
        return { ...prev, questions: prev.questions.filter((qId) => qId !== id) };
      } else {
        return { ...prev, questions: [...prev.questions, id] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createExam(formData);
      alert('Tạo đề thi thành công!');
      navigate('/teacher/exams'); // Quay lại trang danh sách
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || 'Không thể tạo đề thi'));
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto mt-8 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6 border-b pb-2">Tạo Đề Thi Mới</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block font-medium mb-1">Tên đề thi</label>
          <input type="text" required className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Môn học</label>
            <input type="text" required className="w-full border border-gray-300 p-2 rounded outline-none"
              value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} />
          </div>
          <div>
            <label className="block font-medium mb-1">Thời gian (phút)</label>
            <input type="number" required min="1" className="w-full border border-gray-300 p-2 rounded outline-none"
              value={formData.duration} onChange={(e) => setFormData({...formData, duration: Number(e.target.value)})} />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-2 text-red-600">Chọn câu hỏi (Yêu cầu ít nhất 1 câu)</label>
          <div className="border border-gray-300 p-4 rounded max-h-60 overflow-y-auto bg-gray-50 space-y-3">
            {availableQuestions.length === 0 ? <p className="text-gray-500 text-sm">Không có câu hỏi nào khả dụng.</p> : null}
            {availableQuestions.map((q) => (
              <label key={q._id} className="flex items-start space-x-3 cursor-pointer hover:bg-gray-100 p-1 rounded">
                <input type="checkbox"
                  checked={formData.questions.includes(q._id)}
                  onChange={() => handleCheckboxChange(q._id)}
                  className="w-5 h-5 mt-0.5 cursor-pointer" />
                <span className="text-gray-700">{q.content}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded hover:bg-blue-700 transition">
          Lưu Đề Thi
        </button>
      </form>
    </div>
  );
};

export default ExamForm;