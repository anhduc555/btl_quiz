const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getQuestions,
  getSubjects,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/questionController');

router.use(protect, authorize('teacher'));

router.get('/subjects', getSubjects);
router.get('/', getQuestions);
router.get('/:id', getQuestion);
router.post('/', createQuestion);
router.put('/:id', updateQuestion);
router.delete('/:id', deleteQuestion);

module.exports = router;
