const express = require('express');
const router = express.Router();
const examController = require('../controllers/examcontrollers');
const { protect, authorize } = require('../middleware/authMiddleware'); // Middleware bảo mật chung của nhóm

// GET /api/exams dành cho người dùng đã đăng nhập
router.get('/', protect, examController.getAllExams);

// Các thao tác quản lý đề thi chỉ dành riêng cho Teacher
router.get('/:id', protect, authorize('teacher'), examController.getExamById);
router.post('/', protect, authorize('teacher'), examController.createExam);
router.put('/:id', protect, authorize('teacher'), examController.updateExam);
router.delete('/:id', protect, authorize('teacher'), examController.deleteExam);

module.exports = router;