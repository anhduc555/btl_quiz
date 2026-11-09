const Exam = require('../models/exam');


exports.getAllExams = async (req, res) => {
  try {
    // Chỉ lấy thông tin cơ bản của đề thi, KHÔNG dùng populate ở đây để tránh lỗi
    const exams = await Exam.find();
    res.status(200).json(exams);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách đề thi', error });
  }
};


exports.createExam = async (req, res) => {
  try {
    const { title, subject, duration, questions, status } = req.body;

    if (duration <= 0) {
      return res.status(400).json({ message: 'Thời gian làm bài phải lớn hơn 0' });
    }
    if (!questions || questions.length === 0) {
      return res.status(400).json({ message: 'Đề thi phải có ít nhất 1 câu hỏi' });
    }

    const newExam = new Exam({ title, subject, duration, questions, status });
    const savedExam = await newExam.save();
    res.status(201).json(savedExam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi tạo đề thi', error });
  }
};


exports.getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id).populate('questions');
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    res.status(200).json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống', error });
  }
};

