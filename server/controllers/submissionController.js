const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Question = require('../models/Question');

const ALLOW_RETAKE = true;

const isId = (v) => mongoose.isValidObjectId(v);

function publicSubmission(s) {
  return {
    id: s._id.toString(),
    exam: s.exam && s.exam._id ? { id: s.exam._id.toString(), title: s.exam.title } : String(s.exam),
    student:
      s.student && s.student._id
        ? { id: s.student._id.toString(), name: s.student.name, email: s.student.email }
        : String(s.student),
    answers: s.answers.map((a) => ({
      questionId: a.question.toString(),
      selected: a.selected,
      isCorrect: a.isCorrect,
    })),
    correctCount: s.correctCount,
    totalQuestions: s.totalQuestions,
    score: s.score,
    submittedAt: s.submittedAt,
  };
}

exports.submitExam = async (req, res) => {
  try {
    const { examId, answers } = req.body;

    if (!isId(examId) || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'Thiếu hoặc sai dữ liệu bài nộp' });
    }

    const Exam = mongoose.models.Exam;
    let examQuestionIds = null;
    if (Exam) {
      const exam = await Exam.findById(examId);
      if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });
      examQuestionIds = (exam.questions || []).map((q) => String(q._id || q));
    }

    if (!ALLOW_RETAKE) {
      const existed = await Submission.exists({ exam: examId, student: req.user.id });
      if (existed) return res.status(409).json({ message: 'Bạn đã nộp bài cho đề này' });
    }

    const seen = new Set();
    const cleaned = [];
    for (const a of answers) {
      if (
        !a ||
        !isId(a.questionId) ||
        !Number.isInteger(a.selected) ||
        a.selected < 0 ||
        a.selected > 3
      ) {
        return res.status(400).json({ message: 'Câu trả lời không hợp lệ' });
      }
      if (seen.has(a.questionId)) continue;
      if (examQuestionIds && !examQuestionIds.includes(a.questionId)) {
        return res.status(400).json({ message: 'Có câu hỏi không thuộc đề thi' });
      }
      seen.add(a.questionId);
      cleaned.push(a);
    }

    const questions = await Question.find({ _id: { $in: cleaned.map((a) => a.questionId) } });
    const byId = new Map(questions.map((q) => [q._id.toString(), q]));

    const graded = cleaned.map((a) => {
      const q = byId.get(a.questionId);
      const isCorrect = !!q && q.correctIndex === a.selected;
      return { question: a.questionId, selected: a.selected, isCorrect };
    });

    const totalQuestions = examQuestionIds ? examQuestionIds.length : graded.length;
    const correctCount = graded.filter((g) => g.isCorrect).length;
    const score = totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 10 * 100) / 100;

    const submission = await Submission.create({
      exam: examId,
      student: req.user.id,
      answers: graded,
      correctCount,
      totalQuestions,
      score,
    });

    return res.status(201).json(publicSubmission(submission));
  } catch (err) {
    console.error('submitExam:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi nộp bài' });
  }
};

exports.getMySubmissions = async (req, res) => {
  try {
    const list = await Submission.find({ student: req.user.id }).sort({ submittedAt: -1 });
    return res.json(list.map(publicSubmission));
  } catch (err) {
    console.error('getMySubmissions:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getExamSubmissions = async (req, res) => {
  try {
    if (!isId(req.params.examId)) return res.status(400).json({ message: 'ID đề thi không hợp lệ' });
    const list = await Submission.find({ exam: req.params.examId })
      .populate('student', 'name email')
      .sort({ submittedAt: -1 });
    return res.json(list.map(publicSubmission));
  } catch (err) {
    console.error('getExamSubmissions:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getSubmissionById = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'ID không hợp lệ' });
    const s = await Submission.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Không tìm thấy bài nộp' });
    const isOwner = s.student.toString() === String(req.user.id);
    if (!isOwner && req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Không có quyền xem bài nộp này' });
    }
    return res.json(publicSubmission(s));
  } catch (err) {
    console.error('getSubmissionById:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};
