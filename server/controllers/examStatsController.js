const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Exam = require('../models/exam');

// Ngưỡng đạt trên thang điểm 10 (cả nhóm cần thống nhất)
const PASS_SCORE = 5;

// GET /api/submissions/exam/:examId/stats — chỉ giảng viên tạo đề
exports.getExamStats = async (req, res, next) => {
  try {
    const { examId } = req.params;
    if (!mongoose.isObjectIdOrHexString(examId)) {
      return res.status(400).json({ message: 'ID đề thi không hợp lệ' });
    }

    const exam = await Exam.findById(examId).select('createdBy').lean();
    if (!exam) {
      return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    }
    if (String(exam.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Bạn không có quyền xem thống kê đề này' });
    }

    // Chỉ tính bài đã nộp. Bài bị học sinh xóa mềm khỏi lịch sử vẫn được tính.
    const [row] = await Submission.aggregate([
      { $match: { exam: exam._id, status: 'submitted' } },
      {
        $group: {
          _id: null,
          attempts: { $sum: 1 },
          average: { $avg: '$score' },
          highest: { $max: '$score' },
          lowest: { $min: '$score' },
          passed: { $sum: { $cond: [{ $gte: ['$score', PASS_SCORE] }, 1, 0] } },
        },
      },
    ]);

    const stats = row || { attempts: 0, average: 0, highest: 0, lowest: 0, passed: 0 };

    res.json({
      attempts: stats.attempts,
      average: Math.round(stats.average * 100) / 100,
      highest: stats.highest,
      lowest: stats.lowest,
      passed: stats.passed,
      passScore: PASS_SCORE,
    });
  } catch (err) {
    next(err);
  }
};