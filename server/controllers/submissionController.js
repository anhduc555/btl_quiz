const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Question = require('../models/Question');
const Exam = require('../models/exam');

// isValidObjectId của Mongoose chấp nhận cả chuỗi 12 ký tự bất kỳ; dùng hex 24 ký tự để ID sai luôn ra 400
const isId = (v) => typeof v === 'string' && mongoose.isObjectIdOrHexString(v);
const sameId = (a, b) => String(a) === String(b);

// Chuẩn hoá submission trả về client. Tuyệt đối không có correctIndex hay đáp án đúng.
function toPublic(s, { withAnswers = true } = {}) {
  const exam =
    s.exam && s.exam._id
      ? { _id: s.exam._id, title: s.exam.title, subject: s.exam.subject, duration: s.exam.duration }
      : s.exam;

  const out = {
    _id: s._id,
    exam,
    user: s.user && s.user._id ? { _id: s.user._id, name: s.user.name, email: s.user.email } : s.user,
    status: s.status,
    score: s.score,
    correctCount: s.correctCount,
    total: s.total,
    startedAt: s.startedAt,
    submittedAt: s.submittedAt,
  };
  if (withAnswers) {
    out.answers = s.answers.map((a) => ({ question: a.question, selectedIndex: a.selectedIndex }));
  }
  return out;
}

// Kiểm tra mảng answers từ client. Trả { error } hoặc { map: Map<questionId, selectedIndex> }.
function parseAnswers(raw, allowedIds) {
  if (!Array.isArray(raw)) return { error: 'answers phải là một mảng' };

  const map = new Map();
  for (const a of raw) {
    if (!a || !isId(a.question)) return { error: 'Câu hỏi trong answers không hợp lệ' };
    if (!allowedIds.has(a.question)) return { error: 'Có câu hỏi không thuộc đề thi' };

    const v = a.selectedIndex;
    if (v !== null && !(Number.isInteger(v) && v >= 0 && v <= 3)) {
      return { error: 'selectedIndex phải là null hoặc số nguyên từ 0 đến 3' };
    }
    map.set(a.question, v); // trùng câu thì lấy giá trị cuối
  }
  return { map };
}

function mergeAnswers(submission, map) {
  return submission.answers.map((slot) => {
    const key = String(slot.question);
    return {
      question: slot.question,
      selectedIndex: map.has(key) ? map.get(key) : slot.selectedIndex,
    };
  });
}

// Tải bài + kiểm tra tồn tại/chủ bài/chưa nộp. Trả { submission } hoặc { status, message }.
async function loadOwnInProgress(req) {
  if (!isId(req.params.id)) return { status: 400, message: 'ID bài làm không hợp lệ' };

  const submission = await Submission.findById(req.params.id);
  if (!submission) return { status: 404, message: 'Không tìm thấy bài làm' };
  if (!sameId(submission.user, req.user._id)) {
    return { status: 403, message: 'Bạn không có quyền với bài làm này' };
  }
  if (submission.status !== 'in_progress') {
    return { status: 400, message: 'Bài làm đã được nộp' };
  }
  return { submission };
}

// POST /api/submissions/start
exports.startSubmission = async (req, res) => {
  try {
    const { examId } = req.body || {};
    if (!isId(examId)) return res.status(400).json({ message: 'examId thiếu hoặc không hợp lệ' });

    const exam = await Exam.findById(examId).lean();
    if (!exam || exam.status !== 'published') {
      return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    }

    if (await Submission.exists({ user: req.user._id, exam: exam._id })) {
      return res.status(400).json({ message: 'Bạn đã làm đề thi này rồi' });
    }

    // Chỉ lấy content/options — không select correctIndex
    const found = await Question.find({ _id: { $in: exam.questions } }).select('content options').lean();
    const byId = new Map(found.map((q) => [String(q._id), q]));
    const questions = exam.questions.map((id) => byId.get(String(id))).filter(Boolean);

    if (questions.length === 0) {
      return res.status(400).json({ message: 'Đề thi không có câu hỏi hợp lệ' });
    }

    let submission;
    try {
      submission = await Submission.create({
        user: req.user._id,
        exam: exam._id,
        answers: questions.map((q) => ({ question: q._id, selectedIndex: null })),
        total: questions.length,
        status: 'in_progress',
        startedAt: new Date(),
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(400).json({ message: 'Bạn đã làm đề thi này rồi' });
      }
      throw err;
    }

    return res.status(201).json({
      submissionId: submission._id,
      examId: exam._id,
      duration: exam.duration,
      startedAt: submission.startedAt,
      questions: questions.map((q) => ({ _id: q._id, content: q.content, options: q.options })),
    });
  } catch (err) {
    console.error('startSubmission:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi bắt đầu bài thi' });
  }
};

// PUT /api/submissions/:id — lưu nháp
exports.saveDraft = async (req, res) => {
  try {
    const loaded = await loadOwnInProgress(req);
    if (!loaded.submission) return res.status(loaded.status).json({ message: loaded.message });
    const { submission } = loaded;

    const allowed = new Set(submission.answers.map((a) => String(a.question)));
    const parsed = parseAnswers((req.body || {}).answers, allowed);
    if (parsed.error) return res.status(400).json({ message: parsed.error });

    // Ghi nguyên tử với điều kiện status: 'in_progress'. Nếu submit đã chạy xong giữa lúc
    // đọc và ghi thì lần lưu nháp này bị từ chối, không thể ghi đè đáp án đã dùng để chấm điểm.
    const updated = await Submission.findOneAndUpdate(
      { _id: submission._id, user: req.user._id, status: 'in_progress' },
      { $set: { answers: mergeAnswers(submission, parsed.map) } },
      { new: true }
    );
    if (!updated) return res.status(400).json({ message: 'Bài làm đã được nộp' });

    return res.status(200).json(toPublic(updated));
  } catch (err) {
    console.error('saveDraft:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi lưu bài' });
  }
};

// POST /api/submissions/:id/submit — nộp và chấm điểm trên server
exports.submitSubmission = async (req, res) => {
  try {
    const loaded = await loadOwnInProgress(req);
    if (!loaded.submission) return res.status(loaded.status).json({ message: loaded.message });
    const { submission } = loaded;

    let answers = submission.answers.map((a) => ({ question: a.question, selectedIndex: a.selectedIndex }));

    // answers là tuỳ chọn: nếu có thì lưu lựa chọn cuối cùng. Mọi trường khác (score, isCorrect...) bị bỏ qua.
    if (req.body && req.body.answers !== undefined) {
      const allowed = new Set(answers.map((a) => String(a.question)));
      const parsed = parseAnswers(req.body.answers, allowed);
      if (parsed.error) return res.status(400).json({ message: parsed.error });
      answers = mergeAnswers(submission, parsed.map);
    }

    const questions = await Question.find({ _id: { $in: answers.map((a) => a.question) } })
      .select('correctIndex')
      .lean();
    const correctById = new Map(questions.map((q) => [String(q._id), q.correctIndex]));

    // Câu bỏ trống (null) hoặc câu không còn trong ngân hàng đều tính sai
    const correctCount = answers.filter(
      (a) => a.selectedIndex !== null && correctById.get(String(a.question)) === a.selectedIndex
    ).length;

    const total = submission.total;
    const score = Math.round((correctCount / total) * 10 * 10) / 10;

    // Điều kiện status: 'in_progress' làm thao tác nguyên tử — chặn nộp hai lần đồng thời
    const updated = await Submission.findOneAndUpdate(
      { _id: submission._id, user: req.user._id, status: 'in_progress' },
      { $set: { answers, correctCount, score, status: 'submitted', submittedAt: new Date() } },
      { new: true }
    );
    if (!updated) return res.status(400).json({ message: 'Bài làm đã được nộp' });

    return res.status(200).json(toPublic(updated));
  } catch (err) {
    console.error('submitSubmission:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi nộp bài' });
  }
};

// GET /api/submissions/my
exports.getMySubmissions = async (req, res) => {
  try {
    const list = await Submission.find({ user: req.user._id })
      .populate('exam', 'title subject duration')
      .sort({ startedAt: -1 });
    const items = list.map((s) => toPublic(s, { withAnswers: false }));
    return res.status(200).json({ items, total: items.length });
  } catch (err) {
    console.error('getMySubmissions:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/submissions/:id — chủ bài hoặc teacher
exports.getSubmissionById = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'ID bài làm không hợp lệ' });

    const s = await Submission.findById(req.params.id)
      .populate('exam', 'title subject duration')
      .populate('user', 'name email');
    if (!s) return res.status(404).json({ message: 'Không tìm thấy bài làm' });

    const ownerId = s.user && s.user._id ? s.user._id : s.user;
    const isOwner = sameId(ownerId, req.user._id);
    if (!isOwner && req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Bạn không có quyền xem bài làm này' });
    }
    return res.status(200).json(toPublic(s));
  } catch (err) {
    console.error('getSubmissionById:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/submissions/:id — chỉ chủ bài
exports.deleteSubmission = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'ID bài làm không hợp lệ' });

    const s = await Submission.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Không tìm thấy bài làm' });
    if (!sameId(s.user, req.user._id)) {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bài làm này' });
    }

    await s.deleteOne();
    return res.status(204).send();
  } catch (err) {
    console.error('deleteSubmission:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi xóa bài làm' });
  }
};
