const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questioncontrollers');
// Nếu nhóm bạn có middleware xác thực token/role (vd: authMiddleware), có thể import vào đây sau

// Khai báo 2 đường dẫn API
router.get('/', questionController.getAllQuestions);
router.post('/', questionController.createQuestion); // Tạm thời để mở để bạn test thêm câu hỏi cho dễ

module.exports = router;