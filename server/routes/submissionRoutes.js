const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/submissionController');
const { getExamStats } = require('../controllers/examStatsController');

const router = express.Router();

router.use(protect);

router.post('/start', authorize('student'), ctrl.startSubmission);
// Các route cụ thể phải khai báo trước /:id.
router.get('/my', authorize('student'), ctrl.getMySubmissions);
router.get('/active', authorize('student'), ctrl.getActiveSubmission);
router.get('/statuses', authorize('student'), ctrl.getMySubmissionStatuses);
router.get('/exam/:examId/stats', authorize('teacher'), getExamStats);
router.get('/:id', ctrl.getSubmissionById);
router.put('/:id', authorize('student'), ctrl.saveDraft);
router.post('/:id/submit', authorize('student'), ctrl.submitSubmission);
router.delete('/:id', ctrl.deleteSubmission);

module.exports = router;