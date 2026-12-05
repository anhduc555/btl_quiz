const mongoose = require('mongoose');
const Question = require('../models/Question');
const Exam = require('../models/exam');
const Submission = require('../models/Submission');

const getPageNumber = (value, defaultValue, maximum = Infinity) => {
  const parsedValue = Number.parseInt(value, 10);
  if (!Number.isFinite(parsedValue)) return defaultValue;

  return Math.min(Math.max(parsedValue, 1), maximum);
};

const isValidId = (value) => mongoose.isObjectIdOrHexString(value);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const filter = {};
    if (subject) filter.subject = subject;
    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ content: safeSearch }, { subject: safeSearch }];
    }

    const [items, total] = await Promise.all([
      Question.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Question.countDocuments(filter),
    ]);

    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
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
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'ID câu hỏi không hợp lệ' });
    }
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
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'ID câu hỏi không hợp lệ' });
    }

    const validation = validateQuestion(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const existingQuestion = await Question.findById(req.params.id).select('_id');
    if (!existingQuestion) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    const examsUsingQuestion = await Exam.find({ questions: existingQuestion._id }).distinct('_id');
    if (examsUsingQuestion.length > 0 && await Submission.exists({ exam: { $in: examsUsingQuestion } })) {
      return res.status(409).json({
        message: 'Không thể sửa câu hỏi vì đã có học sinh bắt đầu làm đề sử dụng câu hỏi này.',
      });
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
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'ID câu hỏi không hợp lệ' });
    }

    const questionIsInUse = await Exam.exists({ questions: req.params.id });
    if (questionIsInUse) {
      return res.status(409).json({
        message: 'Câu hỏi đang được dùng trong đề thi',
      });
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
