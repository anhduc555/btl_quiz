const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true, // Nội dung câu hỏi (VD: "Giải phương trình sau...")
  },
  options: {
    type: [String],
    required: true, // Mảng chứa các đáp án (VD: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'])
  },
  correctAnswer: {
    type: String,
    required: true, // Chứa nội dung của đáp án đúng để hệ thống tự chấm điểm
  },
  subject: {
    type: String,
    required: true, // Phân loại môn học (VD: "Toán", "Văn", "Khoa học")
  },
  explanation: {
    type: String, 
    // Lời giải chi tiết (Không bắt buộc, nhưng rất hữu ích cho học sinh ôn thi HSA khi xem lại bài)
  }
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);