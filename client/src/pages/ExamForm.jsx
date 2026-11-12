import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api'; // Dùng api mặc định để có sẵn token & config

const ExamForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Lấy ID trên thanh URL nếu đang ở chế độ Sửa
  const isEditMode = Boolean(id); // Nếu có ID tức là đang Sửa đề thi
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 60,
    questions: [],
    status: 'draft'
  });

  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 1. Luôn tải danh sách ngân hàng câu hỏi
        const qRes = await api.get('/questions?limit=200'); 
        setAvailableQuestions(qRes.data.items || qRes.data || []);

        // 2. Nếu đang Sửa, tải dữ liệu đề thi cũ đắp vào Form
        if (isEditMode) {
          const examRes = await api.get(`/exams/${id}`);
          const examData = examRes.data;
          setFormData({
            title: examData.title,
            subject: examData.subject,
            duration: examData.duration,
            // Map mảng các object câu hỏi thành mảng ID để checkbox hoạt động chuẩn
            questions: examData.questions.map(q => q._id || q),
            status: examData.status
          });
        }
      } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        setErrorMsg('Không thể tải dữ liệu. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEditMode]);

  const handleCheckboxChange = (questionId) => {
    setFormData((prev) => {
      const isSelected = prev.questions.includes(questionId);
      if (isSelected) {
        return { ...prev, questions: prev.questions.filter(qid => qid !== questionId) };
      } else {
        return { ...prev, questions: [...prev.questions, questionId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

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
      // SỬA CHỖ NÀY: Dùng PUT nếu đang sửa, POST nếu tạo mới (chuẩn CRUD)
      if (isEditMode) {
        await api.put(`/exams/${id}`, formData);
      } else {
        await api.post('/exams', formData);
      }
      navigate('/teacher/exams');
    } catch (error) {
      console.error(error);
      setErrorMsg(error.response?.data?.message || 'Có lỗi xảy ra khi lưu đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto text-white">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-400 border-b border-gray-700 pb-4">
          {isEditMode ? 'Sửa Đề Thi' : 'Tạo Đề Thi Mới'}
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
              <p className="text-center text-gray-400 py-8">Đang tải dữ liệu...</p>
            ) : availableQuestions.length === 0 ? (
              <div className="text-center text-yellow-400 py-8 bg-gray-700 rounded-lg border border-gray-600 border-dashed">
                Ngân hàng câu hỏi đang trống.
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
            {isSubmitting ? 'Đang lưu...' : (isEditMode ? 'Cập Nhật Đề Thi' : '+ Lưu Đề Thi')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ExamForm;