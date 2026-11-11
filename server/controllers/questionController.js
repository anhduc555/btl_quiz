const mongoose = require('mongoose');
const Question = require('../models/Question');

const getPageNumber = (value, defaultValue, maximum = Infinity) => {
  const parsedValue = Number.parseInt(value, 10);
  if (!Number.isFinite(parsedValue)) return defaultValue;

  return Math.min(Math.max(parsedValue, 1), maximum);
};

const validateQuestion = (body) => {
  const input = body && typeof body === 'object' && !Array.isArray(body)
    ? body
    : {};
  const {
    content,
    options,
    correctIndex,
    subject,
    difficulty = 'medium',
  } = input;

  if (typeof content !== 'string' || !content.trim()) {
    return { error: 'Nội dung câu hỏi không được để trống' };
  }

  if (
    !Array.isArray(options) ||
    options.length !== 4 ||
    Array.from(options).some(
      (option) => typeof option !== 'string' || !option.trim(),
    )
  ) {
    return { error: 'Câu hỏi phải có đúng 4 đáp án không được để trống' };
  }

  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    return { error: 'Đáp án đúng phải là số nguyên từ 0 đến 3' };
  }

  if (typeof subject !== 'string' || !subject.trim()) {
    return { error: 'Môn học không được để trống' };
  }

  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
    return { error: 'Độ khó phải là easy, medium hoặc hard' };
  }

  return {
    data: {
      content: content.trim(),
      options: options.map((option) => option.trim()),
      correctIndex,
      subject: subject.trim(),
      difficulty,
    },
  };
};

exports.getQuestions = async (req, res, next) => {
  try {
    const page = getPageNumber(req.query.page, 1);
    const limit = getPageNumber(req.query.limit, 10, 100);
    const subject = typeof req.query.subject === 'string'
      ? req.query.subject.trim()
      : '';
    const filter = subject ? { subject } : {};

    const [items, total] = await Promise.all([
      Question.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Question.countDocuments(filter),
    ]);

    res.json({ items, total, page });
  } catch (err) {
    next(err);
  }
};

exports.getSubjects = async (req, res, next) => {
  try {
    const subjects = await Question.distinct('subject');
    res.json(subjects.sort((first, second) => first.localeCompare(second, 'vi')));
  } catch (err) {
    next(err);
  }
};

exports.getQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    res.json(question);
  } catch (err) {
    next(err);
  }
};

exports.createQuestion = async (req, res, next) => {
  try {
    const validation = validateQuestion(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const question = await Question.create({
      ...validation.data,
      createdBy: req.user?._id,
    });

    res.status(201).json(question);
  } catch (err) {
    next(err);
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    const validation = validateQuestion(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const existingQuestion = await Question.findById(req.params.id);
    if (!existingQuestion) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    const optionsChanged =
      validation.data.options.length !== existingQuestion.options.length ||
      validation.data.options.some(
        (option, index) => option !== existingQuestion.options[index],
      );
    const correctIndexChanged =
      validation.data.correctIndex !== existingQuestion.correctIndex;

    if (optionsChanged || correctIndexChanged) {
      const Exam = mongoose.models.Exam;
      if (Exam) {
        const questionIsInUse = await Exam.exists({
          questions: existingQuestion._id,
        });

        if (questionIsInUse) {
          return res.status(409).json({
            message: 'Câu hỏi đang được dùng trong đề nên không thể đổi đáp án. Hãy tạo câu hỏi mới.',
          });
        }
      }
    }

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      validation.data,
      { new: true, runValidators: true },
    );

    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    res.json(question);
  } catch (err) {
    next(err);
  }
};

exports.deleteQuestion = async (req, res, next) => {
  try {
    const Exam = mongoose.models.Exam;
    if (Exam) {
      const filter = { questions: req.params.id };
      const [exams, totalExams] = await Promise.all([
        Exam.find(filter)
          .select('title -_id')
          .sort({ title: 1, _id: 1 })
          .limit(3)
          .lean(),
        Exam.countDocuments(filter),
      ]);

      if (totalExams > 0) {
        const examNames = exams.map((exam) => exam.title);
        const examNamesMessage = examNames.length === 1
          ? examNames[0]
          : examNames.join(', ');
        const otherExamsMessage = totalExams > exams.length
          ? ` và ${totalExams - exams.length} đề khác`
          : '';

        return res.status(409).json({
          message: `Câu hỏi đang được dùng trong đề: ${examNamesMessage}${otherExamsMessage}. Hãy gỡ câu hỏi khỏi đề trước khi xóa.`,
        });
      }
    }

    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
