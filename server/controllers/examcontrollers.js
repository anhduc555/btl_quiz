const Exam = require('../models/exam');
// Nhập model Submission nếu có để kiểm tra ràng buộc xóa 409
let Submission;
try {
  Submission = require('../models/Submission');
} catch (e) {
  Submission = null;
}

// Lấy danh sách đề thi
exports.getAllExams = async (req, res) => {
  try {
    const filter = {};
    if (req.user && req.user.role === 'student') {
      filter.status = 'published';
    } else if (req.user && req.user.role === 'teacher') {
      filter.createdBy = req.user._id;
    }
    
    const exams = await Exam.find(filter).select('-__v');
    
    // Đếm questionCount và ẩn mảng questions nếu là student
    const formattedExams = exams.map(exam => {
      const examObj = exam.toObject();
      examObj.questionCount = examObj.questions ? examObj.questions.length : 0;
      
      if (req.user && req.user.role === 'student') {
        delete examObj.questions; // Giấu ID câu hỏi đi theo hợp đồng
      }
      return examObj;
    });

    res.status(200).json({ items: formattedExams, total: formattedExams.length });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách đề thi', error: error.message });
  }
};

// Lấy chi tiết đề thi (Chỉ dành cho Teacher)
exports.getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id).populate('questions');
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    
    // Kiểm tra quyền: Chỉ tác giả mới xem được chi tiết chỉnh sửa
    if (req.user.role === 'teacher' && exam.createdBy && exam.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền truy cập đề thi này' });
    }

    res.status(200).json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống', error: error.message });
  }
};

// Tạo đề thi mới
exports.createExam = async (req, res) => {
  try {
    const { title, subject, duration, questions, status } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ message: 'Tên đề thi và môn học không được bỏ trống' });
    }
    if (!duration || duration <= 0) {
      return res.status(400).json({ message: 'Thời gian làm bài phải lớn hơn 0' });
    }
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Đề thi phải có ít nhất 1 câu hỏi' });
    }

    const newExam = new Exam({
      title,
      subject,
      duration,
      questions,
      status: status || 'draft',
      createdBy: req.user._id // Lấy ID giáo viên từ token JWT
    });

    const savedExam = await newExam.save();
    res.status(201).json(savedExam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi tạo đề thi', error: error.message });
  }
};

// Cập nhật đề thi (PUT /api/exams/:id)
exports.updateExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });

    if (exam.createdBy && exam.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền sửa đề thi này' });
    }

    const { title, subject, duration, questions, status } = req.body;
    if (duration !== undefined && duration <= 0) {
      return res.status(400).json({ message: 'Thời gian làm bài phải lớn hơn 0' });
    }
    if (questions && (!Array.isArray(questions) || questions.length === 0)) {
      return res.status(400).json({ message: 'Đề thi phải có ít nhất 1 câu hỏi' });
    }

    if (title) exam.title = title;
    if (subject) exam.subject = subject;
    if (duration) exam.duration = duration;
    if (questions) exam.questions = questions;
    if (status) exam.status = status;

    const updatedExam = await exam.save();
    res.status(200).json(updatedExam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi cập nhật đề thi', error: error.message });
  }
};

// Xóa đề thi (DELETE /api/exams/:id)
exports.deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });

    if (exam.createdBy && exam.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền xóa đề thi này' });
    }

    // Kiểm tra xem đã có bài nộp cho đề này chưa (Ràng buộc 409)
    if (Submission) {
      const hasSubmission = await Submission.exists({ exam: req.params.id });
      if (hasSubmission) {
        return res.status(409).json({ message: 'Không thể xóa đề thi đã có học sinh làm bài' });
      }
    }

    await Exam.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi xóa đề thi', error: error.message });
  }
};
