const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Question = require('../models/Question');
const Exam = require('../models/exam');
const { canViewSubmission } = require('../utils/submissionAccess');

// Dung sai cho độ trễ mạng và lệch đồng hồ: lưu/nộp muộn hơn hạn chót quá mức này thì bị coi là quá hạn
const GRACE_MS = 15 * 1000;

const isId = (v) => typeof v === 'string' && mongoose.isObjectIdOrHexString(v);
const sameId = (a, b) => String(a) === String(b);

// ---------- Hạn chót ----------

// Hạn chót (ms). Bài cũ chưa có expiresAt thì tính từ duration hiện tại của đề; không tìm được đề thì không giới hạn.
async function getDeadline(sub) {
  if (sub.expiresAt) return new Date(sub.expiresAt).getTime();
  const exam = await Exam.findById(sub.exam).select('duration').lean();
  if (!exam || !exam.duration) return null;
  return new Date(sub.startedAt).getTime() + exam.duration * 60 * 1000;
}

const isExpired = (deadline, now = Date.now()) => deadline !== null && now > deadline + GRACE_MS;

// ---------- Chuẩn hoá dữ liệu trả về ----------

// Tuyệt đối không có correctIndex hay đáp án đúng.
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
    expiresAt: s.expiresAt,
    submittedAt: s.submittedAt,
  };
  if (withAnswers) out.answers = plainAnswers(s.answers);
  return out;
}

const plainAnswers = (answers) => answers.map((a) => ({ question: a.question, selectedIndex: a.selectedIndex }));

// ---------- Kiểm tra answers từ client ----------

// Trả { error } hoặc { map: Map<questionId, selectedIndex> }.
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
      questionContent: slot.questionContent,
      questionOptions: slot.questionOptions,
      correctIndex: slot.correctIndex,
      selectedIndex: map.has(key) ? map.get(key) : slot.selectedIndex,
    };
  });
}

// ---------- Chấm điểm và chốt bài ----------

async function gradeAnswers(answers, total) {
  const correctById = new Map(
    answers
      .filter((answer) => Number.isInteger(answer.correctIndex))
      .map((answer) => [String(answer.question), answer.correctIndex]),
  );
  const legacyIds = answers
    .filter((answer) => !Number.isInteger(answer.correctIndex))
    .map((answer) => answer.question);

  if (legacyIds.length > 0) {
    const questions = await Question.find({ _id: { $in: legacyIds } }).select('correctIndex').lean();
    for (const question of questions) correctById.set(String(question._id), question.correctIndex);
  }

  // Câu bỏ trống tính sai; bài cũ chưa có snapshot sẽ dùng đáp án hiện có trong ngân hàng.
  const correctCount = answers.filter(
    (a) => a.selectedIndex !== null && correctById.get(String(a.question)) === a.selectedIndex
  ).length;

  return { correctCount, score: Math.round((correctCount / total) * 10 * 10) / 10 };
}

// Chốt bài nguyên tử: chỉ ghi nếu bài vẫn in_progress (chặn nộp hai lần và chặn lưu nháp chen vào).
async function finalize(submissionId, answers, total, submittedAt) {
  const { correctCount, score } = await gradeAnswers(answers, total);
  return Submission.findOneAndUpdate(
    { _id: submissionId, status: 'in_progress' },
    { $set: { answers, correctCount, score, status: 'submitted', submittedAt } },
    { new: true }
  );
}

// Bài in_progress đã quá hạn thì tự nộp bằng các đáp án đã lưu trên server (không nhận thêm gì từ client).
async function autoFinalizeIfExpired(sub) {
  if (sub.status !== 'in_progress') return sub;

  const deadline = await getDeadline(sub);
  if (!isExpired(deadline)) return sub;

  const done = await finalize(sub._id, plainAnswers(sub.answers), sub.total, new Date(deadline));
  return done || (await Submission.findById(sub._id)); // nơi khác đã chốt trước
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

// ---------- Handlers ----------

// POST /api/submissions/start
exports.startSubmission = async (req, res) => {
  try {
    const { examId } = req.body || {};
    if (!isId(examId)) return res.status(400).json({ message: 'examId thiếu hoặc không hợp lệ' });

    const exam = await Exam.findById(examId).lean();
    if (!exam || exam.status !== 'published') {
      return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    }

    // Tính cả bài đã "xóa" (xóa mềm): xóa khỏi lịch sử không mở ra lượt làm mới
    if (await Submission.exists({ user: req.user._id, exam: exam._id })) {
      return res.status(400).json({ message: 'Bạn đã làm đề thi này rồi' });
    }

    // Đọc correctIndex để lưu snapshot nội bộ; response bên dưới chỉ gửi content/options.
    const found = await Question.find({ _id: { $in: exam.questions } }).select('content options correctIndex').lean();
    const byId = new Map(found.map((q) => [String(q._id), q]));
    const questions = exam.questions.map((id) => byId.get(String(id))).filter(Boolean);

    if (questions.length === 0) {
      return res.status(400).json({ message: 'Đề thi không có câu hỏi hợp lệ' });
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + exam.duration * 60 * 1000);

    let submission;
    try {
      submission = await Submission.create({
        user: req.user._id,
        exam: exam._id,
        answers: questions.map((q) => ({
          question: q._id,
          questionContent: q.content,
          questionOptions: q.options,
          correctIndex: q.correctIndex,
          selectedIndex: null,
        })),
        total: questions.length,
        status: 'in_progress',
        startedAt,
        expiresAt,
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
      expiresAt: submission.expiresAt,
      serverTime: new Date(),
      questions: questions.map((q) => ({ _id: q._id, content: q.content, options: q.options })),
    });
  } catch (err) {
    console.error('startSubmission:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi bắt đầu bài thi' });
  }
};

// GET /api/submissions/active?examId=...
// Cho biết học sinh đang ở đâu với đề này, để client biết nên làm tiếp, xem kết quả hay bắt đầu mới:
//  - 200 status 'in_progress': bài đang làm dở, kèm câu hỏi và đáp án đã lưu (khôi phục sau reload/đổi thiết bị)
//  - 200 status 'submitted': bài đã nộp (kể cả vừa bị tự nộp do hết giờ), chỉ trả nhận diện để client chuyển sang trang kết quả
//  - 409: bài đã bị xóa khỏi lịch sử nhưng vẫn tính là đã làm, không làm lại được
//  - 404: chưa từng có bài nào, client mới được gọi POST /start
exports.getActiveSubmission = async (req, res) => {
  try {
    const { examId } = req.query;
    if (!isId(examId)) return res.status(400).json({ message: 'examId thiếu hoặc không hợp lệ' });

    let sub = await Submission.findOne({ user: req.user._id, exam: examId });
    if (!sub) return res.status(404).json({ message: 'Chưa có bài làm nào cho đề này' });
    if (sub.deletedAt) return res.status(409).json({ message: 'Bạn đã làm đề thi này rồi' });

    sub = await autoFinalizeIfExpired(sub);

    if (sub.status === 'submitted') {
      return res.status(200).json({
        submissionId: sub._id,
        examId: sub.exam,
        status: 'submitted',
        submittedAt: sub.submittedAt,
        serverTime: new Date(),
      });
    }

    const exam = await Exam.findById(sub.exam).select('duration').lean();
    const slotIds = sub.answers.map((a) => a.question);
    const found = await Question.find({ _id: { $in: slotIds } }).select('content options').lean();
    const byId = new Map(found.map((q) => [String(q._id), q]));
    const questions = slotIds
      .map((id) => {
        const slot = sub.answers.find((answer) => sameId(answer.question, id));
        const current = byId.get(String(id));
        if (!slot) return current;
        if (slot.questionContent && Array.isArray(slot.questionOptions)) {
          return { _id: id, content: slot.questionContent, options: slot.questionOptions };
        }
        return current;
      })
      .filter(Boolean)
      .map((q) => ({ _id: q._id, content: q.content, options: q.options })); // không có correctIndex

    const startedAt = new Date(sub.startedAt);
    const expiresAt = sub.expiresAt || (exam ? new Date(startedAt.getTime() + exam.duration * 60 * 1000) : null);

    return res.status(200).json({
      submissionId: sub._id,
      examId: sub.exam,
      status: 'in_progress',
      duration: exam ? exam.duration : null,
      startedAt,
      expiresAt,
      serverTime: new Date(),
      questions,
      answers: plainAnswers(sub.answers),
    });
  } catch (err) {
    console.error('getActiveSubmission:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi khôi phục bài làm' });
  }
};

// PUT /api/submissions/:id — lưu nháp
exports.saveDraft = async (req, res) => {
  try {
    const loaded = await loadOwnInProgress(req);
    if (!loaded.submission) return res.status(loaded.status).json({ message: loaded.message });
    const { submission } = loaded;

    // Quá hạn: không nhận thêm đáp án, tự nộp bằng những gì đã lưu
    if (isExpired(await getDeadline(submission))) {
      await autoFinalizeIfExpired(submission);
      return res.status(400).json({ message: 'Đã hết thời gian làm bài, bài làm đã được nộp tự động' });
    }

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

    const deadline = await getDeadline(submission);
    const late = isExpired(deadline);

    let answers = plainAnswers(submission.answers);

    // Nộp muộn quá dung sai: bỏ qua answers trong body, chỉ chấm các đáp án đã lưu trước hạn.
    // Nộp đúng hạn: answers là tuỳ chọn, nếu có thì lưu lựa chọn cuối cùng (mọi trường khác như score, isCorrect đều bị bỏ qua).
    if (!late && req.body && req.body.answers !== undefined) {
      const allowed = new Set(answers.map((a) => String(a.question)));
      const parsed = parseAnswers(req.body.answers, allowed);
      if (parsed.error) return res.status(400).json({ message: parsed.error });
      answers = mergeAnswers(submission, parsed.map);
    }

    const submittedAt = late ? new Date(deadline) : new Date();
    const updated = await finalize(submission._id, answers, submission.total, submittedAt);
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
    const query = () => Submission.find({ user: req.user._id, deletedAt: null }).sort({ startedAt: -1 });

    let list = await query();

    // Bài đã quá hạn thì tự nộp trước khi trả về
    const results = await Promise.all(
      list.map(async (s) => (s.status === 'in_progress' ? (await autoFinalizeIfExpired(s)).status : s.status))
    );
    if (results.some((status, i) => status !== list[i].status)) list = await query();

    await Submission.populate(list, { path: 'exam', select: 'title subject duration' });
    const items = list.map((s) => toPublic(s, { withAnswers: false }));
    return res.status(200).json({ items, total: items.length });
  } catch (err) {
    console.error('getMySubmissions:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};

// GET /api/submissions/statuses — includes attempts hidden from history.
exports.getMySubmissionStatuses = async (req, res) => {
  try {
    const submissions = await Submission.find({ user: req.user._id });
    const items = await Promise.all(
      submissions.map(async (submission) => {
        const currentSubmission =
          submission.status === 'in_progress'
            ? await autoFinalizeIfExpired(submission)
            : submission;

        return {
          examId: String(currentSubmission.exam),
          status: currentSubmission.status,
        };
      })
    );

    return res.status(200).json({ items });
  } catch (err) {
    console.error('getMySubmissionStatuses:', err.message);
    return res.status(500).json({ message: 'Không thể tải trạng thái bài làm' });
  }
};

// GET /api/submissions/:id — chủ bài hoặc teacher
exports.getSubmissionById = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'ID bài làm không hợp lệ' });

    let s = await Submission.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Không tìm thấy bài làm' });

    const isOwner = sameId(s.user, req.user._id);
    let examOwnerId = null;
    if (!isOwner && req.user.role === 'teacher') {
      const exam = await Exam.findById(s.exam).select('createdBy').lean();
      examOwnerId = exam && exam.createdBy;
    }
    const canView = canViewSubmission({
      viewerId: req.user._id,
      viewerRole: req.user.role,
      submissionUserId: s.user,
      examOwnerId,
    });
    if (!canView) {
      return res.status(403).json({ message: 'Bạn không có quyền xem bài làm này' });
    }
    // Bài đã xóa khỏi lịch sử: chủ bài coi như không còn, teacher vẫn xem được
    if (isOwner && s.deletedAt) return res.status(404).json({ message: 'Không tìm thấy bài làm' });

    s = await autoFinalizeIfExpired(s);
    await s.populate([
      { path: 'exam', select: 'title subject duration' },
      { path: 'user', select: 'name email' },
    ]);
    return res.status(200).json(toPublic(s));
  } catch (err) {
    console.error('getSubmissionById:', err.message);
    return res.status(500).json({ message: 'Lỗi server' });
  }
};

// DELETE /api/submissions/:id — chỉ chủ bài, chỉ bài đã nộp
// Chính sách: xóa mềm. Bài biến mất khỏi lịch sử của học sinh nhưng vẫn giữ trong database
// và vẫn tính là đã làm đề đó, nên xóa không mở ra lượt làm lại và không làm đứt lịch sử của đề.
exports.deleteSubmission = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'ID bài làm không hợp lệ' });

    const s = await Submission.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Không tìm thấy bài làm' });
    if (!sameId(s.user, req.user._id)) {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bài làm này' });
    }
    if (s.deletedAt) return res.status(404).json({ message: 'Không tìm thấy bài làm' });
    if (s.status === 'in_progress') {
      return res.status(400).json({ message: 'Không thể xóa bài đang làm dở. Hãy nộp bài trước.' });
    }

    await Submission.updateOne({ _id: s._id }, { $set: { deletedAt: new Date() } });
    return res.status(204).send();
  } catch (err) {
    console.error('deleteSubmission:', err.message);
    return res.status(500).json({ message: 'Lỗi server khi xóa bài làm' });
  }
};
