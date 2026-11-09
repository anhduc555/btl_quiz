import { useState, useEffect } from 'react';
import { getQuestions, createQuestion } from '../services/questionService';

const QuestionListPage = () => {
  const [questions, setQuestions] = useState([]);
  const [formData, setFormData] = useState({
    content: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    subject: 'Toán',
    explanation: ''
  });

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const res = await getQuestions();
      setQuestions(res.data);
    } catch (error) {
      console.error('Lỗi tải câu hỏi:', error);
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createQuestion(formData);
      alert('Thêm câu hỏi HSA thành công!');
      // Xóa trắng form sau khi thêm
      setFormData({ content: '', options: ['', '', '', ''], correctAnswer: '', subject: 'Toán', explanation: '' });
      loadQuestions();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || 'Không thể thêm câu hỏi'));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto text-white flex gap-6">
      {/* Cột trái: Form nhập câu hỏi */}
      <div className="w-1/3 bg-gray-800 p-4 rounded-lg h-fit">
        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2">Thêm câu hỏi mới</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Môn học</label>
            <input type="text" className="w-full p-2 bg-gray-700 rounded" value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm mb-1">Nội dung câu hỏi</label>
            <textarea className="w-full p-2 bg-gray-700 rounded h-24" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} required placeholder="VD: Đạo hàm của hàm số..." />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm">4 Đáp án (A, B, C, D)</label>
            {['A', 'B', 'C', 'D'].map((label, index) => (
              <div key={label} className="flex items-center gap-2">
                <span className="font-bold">{label}:</span>
                <input type="text" className="flex-1 p-2 bg-gray-700 rounded" value={formData.options[index]} onChange={(e) => handleOptionChange(index, e.target.value)} required />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm mb-1">Chọn đáp án đúng</label>
            <select className="w-full p-2 bg-gray-700 rounded" value={formData.correctAnswer} onChange={(e) => setFormData({...formData, correctAnswer: e.target.value})} required>
              <option value="">-- Chọn đáp án đúng --</option>
              {formData.options.map((opt, i) => opt && (
                <option key={i} value={opt}>Đáp án {['A', 'B', 'C', 'D'][i]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Lời giải chi tiết (không bắt buộc)</label>
            <textarea className="w-full p-2 bg-gray-700 rounded h-16" value={formData.explanation} onChange={(e) => setFormData({...formData, explanation: e.target.value})} />
          </div>

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 p-2 rounded font-bold transition">
            + Lưu Câu Hỏi
          </button>
        </form>
      </div>

      {/* Cột phải: Danh sách câu hỏi */}
      <div className="w-2/3 bg-gray-800 p-4 rounded-lg">
        <h3 className="text-xl font-bold mb-4 border-b border-gray-600 pb-2">Ngân hàng câu hỏi ({questions.length})</h3>
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {questions.length === 0 ? <p className="text-gray-400">Chưa có câu hỏi nào.</p> : null}
          {questions.map((q, index) => (
            <div key={q._id} className="p-3 bg-gray-700 rounded border border-gray-600">
              <p className="font-bold mb-2">Câu {index + 1}: {q.content}</p>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-300">
                {q.options.map((opt, i) => (
                  <div key={i} className={opt === q.correctAnswer ? "text-green-400 font-bold" : ""}>
                    {['A', 'B', 'C', 'D'][i]}. {opt} {opt === q.correctAnswer && " (Đúng)"}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestionListPage;