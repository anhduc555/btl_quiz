const router = require('express').Router();
const {
  getQuestions,
  getSubjects,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/questionController');

// Giai đoạn 7: gắn protect và authorize('teacher') tại đây.
router.get('/subjects', getSubjects);
router.get('/', getQuestions);
router.get('/:id', getQuestion);
router.post('/', createQuestion);
router.put('/:id', updateQuestion);
router.delete('/:id', deleteQuestion);

module.exports = router;
