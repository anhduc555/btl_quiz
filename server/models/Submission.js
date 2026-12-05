const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    // Snapshot nội dung/đáp án lúc bắt đầu để kết quả lịch sử không đổi nếu ngân hàng câu hỏi thay đổi.
    questionContent: { type: String, default: null },
    questionOptions: { type: [String], default: undefined },
    correctIndex: { type: Number, min: 0, max: 3, default: null },
    // null = chưa trả lời; 0-3 = chỉ số đáp án
    selectedIndex: {
      type: Number,
      default: null,
      validate: {
        validator: (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 3),
        message: 'selectedIndex phải là null hoặc số nguyên từ 0 đến 3',
      },
    },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    answers: { type: [answerSchema], default: [] },
    score: { type: Number, default: 0, min: 0, max: 10 }, // thang điểm 10
    correctCount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 1 }, // tổng câu của đề lúc bắt đầu
    status: { type: String, enum: ['in_progress', 'submitted'], default: 'in_progress' },
    startedAt: { type: Date, default: Date.now },
    // Hạn chót do server tính lúc bắt đầu (startedAt + duration của đề), không đổi dù đề bị sửa về sau
    expiresAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
    // Xóa mềm: học sinh "xóa" bài khỏi lịch sử nhưng vẫn tính là đã làm đề này (không làm lại được)
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Mỗi user chỉ có một lần làm cho mỗi đề (MVP không có retake)
submissionSchema.index({ user: 1, exam: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
