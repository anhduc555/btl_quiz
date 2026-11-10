import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createExam } from '../services/examService';
import { getQuestions } from '../services/questionService'; // Gọi API lấy câu hỏi của TV-A

const ExamForm = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 60,
    questions: [], // Mảng chứa ID các câu hỏi
    status: 'draft'
  });

  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Lấy dữ liệu Ngân hàng câu hỏi từ DB về khi mở trang
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await getQuestions();
        setAvailableQuestions(res.data.items || res.data || []);
      } catch (error) {
        console.error('Lỗi khi tải câu hỏi:', error);
        setErrorMsg('Không thể tải danh sách câu hỏi từ ngân hàng.');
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
        // Bỏ chọn
        return { ...prev, questions: prev.questions.filter(id => id !== questionId) };
      } else {
        // Chọn thêm
        return { ...prev, questions: [...prev.questions, questionId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Validate form cơ bản
    if (!formData.title.trim() || !formData.subject.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ Tên đề thi và Môn học.');
      return;
    }
    if (formData.duration <= 0) {
      setErrorMsg('Thời gian làm bài phải lớn hơn 0 phút.');
      return;
    }
    if (formData.questions.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 câu hỏi cho đề thi!');
      return;
    }

    try {
      setIsSubmitting(true);
      await createExam(formData);
      // Chuyển hướng về trang danh sách đề thi sau khi tạo thành công
      navigate('/teacher/exams');
    } catch (error) {
      console.error(error);
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi tạo đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto text-white">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-400 border-b border-gray-700 pb-4">
          Tạo Đề Thi Mới
        </h2>

        {errorMsg && (
          <div className="bg-red-500 text-white p-3 rounded mb-6 text-center shadow">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold text-gray-300">Tên đề thi</label>
              <input
                type="text"
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="VD: Đề thi thử HSA lần 1..."
                required
              />
            </div>
            
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block mb-2 font-semibold text-gray-300">Môn học</label>
                <input
                  type="text"
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="VD: Toán"
                  required
                />
              </div>
              <div className="flex-1">
                <label className="block mb-2 font-semibold text-gray-300">Thời gian (phút)</label>
                <input
                  type="number"
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                  min="1"
                  required
                />
              </div>
            </div>
          </div>

          {/* Khu vực danh sách checkbox câu hỏi */}
          <div className="mt-8 pt-6 border-t border-gray-700">
            <div className="flex justify-between items-end mb-4">
              <label className="block font-bold text-xl text-gray-200">
                Chọn câu hỏi từ Ngân hàng
              </label>
              <span className="text-blue-400 font-medium bg-blue-900 bg-opacity-30 px-3 py-1 rounded-full">
                Đã chọn: {formData.questions.length} câu
              </span>
            </div>

            {loading ? (
              <p className="text-center text-gray-400 py-8">Đang tải ngân hàng câu hỏi...</p>
            ) : availableQuestions.length === 0 ? (
              <div className="text-center text-yellow-400 py-8 bg-gray-700 rounded-lg border border-gray-600 border-dashed">
                Ngân hàng câu hỏi đang trống. Vui lòng yêu cầu Giảng viên thêm câu hỏi trước!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {availableQuestions.map((q, index) => (
                  <label 
                    key={q._id} 
                    className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                      formData.questions.includes(q._id) 
                        ? 'bg-blue-900 border-blue-500 bg-opacity-40' 
                        : 'bg-gray-700 border-gray-600 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 w-5 h-5 accent-blue-500 cursor-pointer"
                      checked={formData.questions.includes(q._id)}
                      onChange={() => handleCheckboxChange(q._id)}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-100 text-lg mb-1">
                        <span className="text-blue-400 mr-1">Câu {index + 1}:</span> {q.content}
                      </p>
                      <span className="inline-block text-xs font-semibold px-2 py-1 bg-gray-800 text-gray-300 rounded">
                        Môn: {q.subject || 'Chưa phân loại'}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className={`w-full py-4 rounded-lg font-bold text-lg uppercase tracking-wider transition-all shadow-lg ${
              isSubmitting 
                ? 'bg-gray-600 cursor-not-allowed text-gray-300' 
                : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-500/50'
            }`}
          >
            {isSubmitting ? 'Đang lưu đề thi...' : '+ Lưu Đề Thi'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ExamForm;