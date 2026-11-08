const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/submissionController');

const router = express.Router();

router.post('/', protect, authorize('student'), ctrl.submitExam);
router.get('/me', protect, authorize('student'), ctrl.getMySubmissions);
router.get('/exam/:examId', protect, authorize('teacher'), ctrl.getExamSubmissions);
router.get('/:id', protect, ctrl.getSubmissionById);

module.exports = router;
