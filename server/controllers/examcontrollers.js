const mongoose = require('mongoose');
const Exam = require('../models/exam');
// THÊM: Cần import model Question để đếm và kiểm tra ID câu hỏi có tồn tại không
const Question = require('../models/Question'); 

// Nhập model Submission nếu có để kiểm tra ràng buộc xóa 409
const Submission = require('../models/Submission');

const isValidId = (value) => mongoose.isObjectIdOrHexString(value);
const reportServerError = (operation, error) => {
  console.error(`${operation}:`, error);
};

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
    reportServerError('getAllExams', error);
    res.status(500).json({ message: 'Không thể tải danh sách đề thi lúc này' });
  }
};

// Lấy chi tiết đề thi (Chỉ dành cho Teacher)
exports.getExamById = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'ID đề thi không hợp lệ' });
  }

  try {
    const exam = await Exam.findById(req.params.id).populate('questions');
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    
    // Kiểm tra quyền: Chỉ tác giả mới xem được chi tiết chỉnh sửa
    // Fail closed for legacy records without an owner: never let an unknown owner pass authorization.
    if (req.user.role === 'teacher' && (!exam.createdBy || exam.createdBy.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Bạn không có quyền truy cập đề thi này' });
    }

    res.status(200).json(exam);
  } catch (error) {
    reportServerError('getExamById', error);
    res.status(500).json({ message: 'Không thể tải đề thi lúc này' });
  }
};

// Tạo đề thi mới
exports.createExam = async (req, res) => {
  try {
    const { title, subject, duration, questions, status } = req.body;

    // VALIDATION CHẶT CHẼ THEO YÊU CẦU LEADER
    if (typeof title !== 'string' || !title.trim() || typeof subject !== 'string' || !subject.trim()) {
      return res.status(400).json({ message: 'Tên đề thi và môn học không được bỏ trống' });
    }
    
    // 1. Kiểm tra duration là số hữu hạn và > 0
    if (typeof duration !== 'number' || !Number.isFinite(duration) || duration <= 0) {
      return res.status(400).json({ message: 'Thời gian làm bài phải là một số hợp lệ và lớn hơn 0' });
    }

    // 2. Kiểm tra status chỉ nhận draft hoặc published
    if (status && !['draft', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ. Chỉ chấp nhận "draft" hoặc "published"' });
    }

    // 3. Kiểm tra mảng questions không rỗng
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Đề thi phải có ít nhất 1 câu hỏi (mảng ID hợp lệ)' });
    }

    if (questions.some((id) => !isValidId(id))) {
      return res.status(400).json({ message: 'Danh sách câu hỏi chứa ID không hợp lệ' });
    }
    if (new Set(questions.map(String)).size !== questions.length) {
      return res.status(400).json({ message: 'Đề thi không được chứa câu hỏi trùng lặp' });
    }

    // 4. Kiểm tra TẤT CẢ các ID câu hỏi có thực sự tồn tại trong DB không
    const validQuestionsCount = await Question.countDocuments({ _id: { $in: questions } });
    if (validQuestionsCount !== questions.length) {
      return res.status(400).json({ message: 'Một hoặc nhiều câu hỏi không tồn tại trong hệ thống. Vui lòng kiểm tra lại.' });
    }

    const newExam = new Exam({
      title: title.trim(),
      subject: subject.trim(),
      duration,
      questions,
      status: status || 'draft',
      createdBy: req.user._id // Lấy ID giáo viên từ token JWT
    });

    const savedExam = await newExam.save();
    res.status(201).json(savedExam);
  } catch (error) {
    reportServerError('createExam', error);
    res.status(500).json({ message: 'Không thể tạo đề thi lúc này' });
  }
};

// Cập nhật đề thi (PUT /api/exams/:id)
exports.updateExam = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'ID đề thi không hợp lệ' });
  }

  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });

    if (!exam.createdBy || exam.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền sửa đề thi này' });
    }

    if (await Submission.exists({ exam: exam._id })) {
      return res.status(409).json({
        message: 'Không thể sửa đề thi vì đã có học sinh bắt đầu làm. Hãy tạo đề mới nếu cần thay đổi nội dung.',
      });
    }

    const { title, subject, duration, questions, status } = req.body;

    if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
      return res.status(400).json({ message: 'Tên đề thi không được để trống' });
    }
    if (subject !== undefined && (typeof subject !== 'string' || !subject.trim())) {
      return res.status(400).json({ message: 'Môn học không được để trống' });
    }
    
    // VALIDATION CHO API PUT
    if (duration !== undefined) {
      if (typeof duration !== 'number' || !Number.isFinite(duration) || duration <= 0) {
        return res.status(400).json({ message: 'Thời gian làm bài phải là một số hợp lệ và lớn hơn 0' });
      }
    }
    
    if (status !== undefined) {
      if (!['draft', 'published'].includes(status)) {
        return res.status(400).json({ message: 'Trạng thái không hợp lệ. Chỉ chấp nhận "draft" hoặc "published"' });
      }
    }

    if (questions !== undefined) {
      if (!Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({ message: 'Đề thi phải có ít nhất 1 câu hỏi (mảng ID hợp lệ)' });
      }
      if (questions.some((id) => !isValidId(id))) {
        return res.status(400).json({ message: 'Danh sách câu hỏi chứa ID không hợp lệ' });
      }
      if (new Set(questions.map(String)).size !== questions.length) {
        return res.status(400).json({ message: 'Đề thi không được chứa câu hỏi trùng lặp' });
      }
      
      const validQuestionsCount = await Question.countDocuments({ _id: { $in: questions } });
      if (validQuestionsCount !== questions.length) {
        return res.status(400).json({ message: 'Một hoặc nhiều câu hỏi không tồn tại trong hệ thống.' });
      }
    }

    if (title !== undefined) exam.title = title.trim();
    if (subject !== undefined) exam.subject = subject.trim();
    if (duration !== undefined) exam.duration = duration;
    if (questions !== undefined) exam.questions = questions;
    if (status !== undefined) exam.status = status;

    const updatedExam = await exam.save();
    res.status(200).json(updatedExam);
  } catch (error) {
    reportServerError('updateExam', error);
    res.status(500).json({ message: 'Không thể cập nhật đề thi lúc này' });
  }
};

// Xóa đề thi (DELETE /api/exams/:id)
exports.deleteExam = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'ID đề thi không hợp lệ' });
  }

  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Không tìm thấy đề thi' });

    if (!exam.createdBy || exam.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Bạn không có quyền xóa đề thi này' });
    }

    // Kiểm tra xem đã có bài nộp cho đề này chưa (Ràng buộc 409)
    const hasSubmission = await Submission.exists({ exam: req.params.id });
    if (hasSubmission) {
      return res.status(409).json({ message: 'Không thể xóa đề thi đã có học sinh làm bài' });
    }

    await Exam.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (error) {
    reportServerError('deleteExam', error);
    res.status(500).json({ message: 'Không thể xóa đề thi lúc này' });
  }
};
