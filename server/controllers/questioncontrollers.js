const Question = require('../models/question');

// Hàm 1: Lấy toàn bộ câu hỏi (để hiển thị ra danh sách)
exports.getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.find();
    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách câu hỏi', error });
  }
};

// Hàm 2: Tạo câu hỏi mới (nhập từ form)
exports.createQuestion = async (req, res) => {
  try {
    const { content, options, correctAnswer, subject, explanation } = req.body;

    // Ép chuẩn form thi trắc nghiệm HSA: Bắt buộc phải có đủ 4 đáp án
    if (!content || !options || options.length < 4 || !correctAnswer || !subject) {
      return res.status(400).json({ message: 'Vui lòng nhập đủ nội dung, môn học, đáp án đúng và ít nhất 4 lựa chọn A, B, C, D!' });
    }

    const newQuestion = new Question({
      content,
      options,
      correctAnswer,
      subject,
      explanation
    });

    const savedQuestion = await newQuestion.save();
    res.status(201).json(savedQuestion);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi tạo câu hỏi', error });
  }
};