const test = require('node:test');
const assert = require('node:assert/strict');
const Submission = require('../models/Submission');
const Exam = require('../models/exam');
const {
  getMySubmissionStatuses,
  getSubmissionById,
  startSubmission,
} = require('../controllers/submissionController');

const SUBMISSION_ID = '64b000000000000000000001';
const EXAM_ID = '64b000000000000000000002';
const STUDENT_ID = '64b000000000000000000003';
const OTHER_STUDENT_ID = '64b000000000000000000004';
const TEACHER_ID = '64b000000000000000000005';
const OTHER_TEACHER_ID = '64b000000000000000000006';
const QUESTION_ID = '64b000000000000000000007';

function makeSubmission() {
  return {
    _id: SUBMISSION_ID,
    user: STUDENT_ID,
    exam: EXAM_ID,
    status: 'submitted',
    score: 10,
    correctCount: 1,
    total: 1,
    startedAt: new Date('2026-01-01T10:00:00Z'),
    expiresAt: new Date('2026-01-01T10:30:00Z'),
    submittedAt: new Date('2026-01-01T10:10:00Z'),
    deletedAt: null,
    answers: [{ question: QUESTION_ID, selectedIndex: 1, correctIndex: 1 }],
    async populate() {
      this.exam = { _id: EXAM_ID, title: 'Kiểm tra', subject: 'Web', duration: 30 };
      this.user = { _id: STUDENT_ID, name: 'Student', email: 'student@example.com' };
      return this;
    },
  };
}

function makeResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function makeRequest(userId, role) {
  return { params: { id: SUBMISSION_ID }, user: { _id: userId, role } };
}

function mockSubmission(t, submission = makeSubmission()) {
  t.mock.method(Submission, 'findById', async () => submission);
  return submission;
}

function mockExamOwner(t, ownerId) {
  t.mock.method(Exam, 'findById', () => ({
    select: () => ({ lean: async () => (ownerId ? { createdBy: ownerId } : null) }),
  }));
}

test('result endpoint lets a student view their own result without answer keys', async (t) => {
  mockSubmission(t);
  const res = makeResponse();

  await getSubmissionById(makeRequest(STUDENT_ID, 'student'), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.answers, [{ question: QUESTION_ID, selectedIndex: 1 }]);
  assert.equal('correctIndex' in res.body.answers[0], false);
});

test('result endpoint denies another student', async (t) => {
  mockSubmission(t);
  const res = makeResponse();

  await getSubmissionById(makeRequest(OTHER_STUDENT_ID, 'student'), res);

  assert.equal(res.statusCode, 403);
});

test('result endpoint lets the exam owner teacher view a result', async (t) => {
  mockSubmission(t);
  mockExamOwner(t, TEACHER_ID);
  const res = makeResponse();

  await getSubmissionById(makeRequest(TEACHER_ID, 'teacher'), res);

  assert.equal(res.statusCode, 200);
});

test('result endpoint denies a different teacher', async (t) => {
  mockSubmission(t);
  mockExamOwner(t, TEACHER_ID);
  const res = makeResponse();

  await getSubmissionById(makeRequest(OTHER_TEACHER_ID, 'teacher'), res);

  assert.equal(res.statusCode, 403);
});

test('result endpoint denies teachers when the exam owner is unknown', async (t) => {
  mockSubmission(t);
  mockExamOwner(t, null);
  const res = makeResponse();

  await getSubmissionById(makeRequest(TEACHER_ID, 'teacher'), res);

  assert.equal(res.statusCode, 403);
});

test('submission statuses include hidden attempts without exposing scores', async (t) => {
  t.mock.method(Submission, 'find', async () => [
    {
      exam: EXAM_ID,
      status: 'submitted',
      deletedAt: new Date('2026-01-02T10:00:00Z'),
      score: 9,
    },
  ]);
  const res = makeResponse();

  await getMySubmissionStatuses({ user: { _id: STUDENT_ID } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    items: [{ examId: EXAM_ID, status: 'submitted' }],
  });
  assert.equal('score' in res.body.items[0], false);
});

test('student cannot start an exam that already has a submission', async (t) => {
  t.mock.method(Exam, 'findById', () => ({
    lean: async () => ({ _id: EXAM_ID, status: 'published' }),
  }));
  t.mock.method(Submission, 'exists', async (filter) => {
    assert.deepEqual(filter, { user: STUDENT_ID, exam: EXAM_ID });
    return { _id: SUBMISSION_ID };
  });
  const res = makeResponse();

  await startSubmission(
    { body: { examId: EXAM_ID }, user: { _id: STUDENT_ID } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, 'Bạn đã làm đề thi này rồi');
});
