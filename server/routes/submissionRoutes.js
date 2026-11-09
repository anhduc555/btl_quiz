const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/submissionController');

const router = express.Router();

router.use(protect);

router.post('/start', authorize('student'), ctrl.startSubmission);
// /my phải khai báo trước /:id để Express không hiểu "my" là ID
router.get('/my', authorize('student'), ctrl.getMySubmissions);
router.get('/:id', ctrl.getSubmissionById);
router.put('/:id', authorize('student'), ctrl.saveDraft);
router.post('/:id/submit', authorize('student'), ctrl.submitSubmission);
router.delete('/:id', ctrl.deleteSubmission);

module.exports = router;
