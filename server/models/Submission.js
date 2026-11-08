const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    selected: { type: Number, required: true, min: 0, max: 3 }, // chỉ số đáp án 0-3, khớp Question.correctIndex
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answers: { type: [answerSchema], default: [] },
    correctCount: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 0 },
    score: { type: Number, required: true, min: 0, max: 10 }, // thang điểm 10
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

submissionSchema.index({ exam: 1, student: 1 });

module.exports = mongoose.model('Submission', submissionSchema);
