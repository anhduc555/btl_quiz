const express = require('express');
const router = express.Router();

const examController = require('../controllers/examcontrollers'); 


router.get('/', examController.getAllExams);
router.post('/', examController.createExam);
router.get('/:id', examController.getExamById);

module.exports = router;