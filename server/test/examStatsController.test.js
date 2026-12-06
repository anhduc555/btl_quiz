const test = require('node:test');
const assert = require('node:assert/strict');
const Submission = require('../models/Submission');
const Exam = require('../models/exam');
const { getExamStats } = require('../controllers/examStatsController');

const EXAM_ID = '64b000000000000000000002';
const TEACHER_ID = '64b000000000000000000005';
const OTHER_TEACHER_ID = '64b000000000000000000006';

function makeResponse() {
  return {
    statusCode: 200,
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

function makeRequest(examId = EXAM_ID, teacherId = TEACHER_ID) {
  return { params: { examId }, user: { _id: teacherId, role: 'teacher' } };
}

function mockExam(t, exam) {
  t.mock.method(Exam, 'findById', () => ({
    select: () => ({ lean: async () => exam }),
  }));
}

test('exam stats rejects malformed exam IDs without querying the database', async (t) => {
  t.mock.method(Exam, 'findById', () => assert.fail('should not query invalid ID'));
  const res = makeResponse();

  await getExamStats(makeRequest('invalid'), res, assert.fail);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, 'ID đề thi không hợp lệ');
});

test('exam stats returns 404 when the exam does not exist', async (t) => {
  mockExam(t, null);
  const res = makeResponse();

  await getExamStats(makeRequest(), res, assert.fail);

  assert.equal(res.statusCode, 404);
});

test('exam stats denies a teacher who does not own the exam', async (t) => {
  mockExam(t, { _id: EXAM_ID, createdBy: TEACHER_ID });
  const res = makeResponse();

  await getExamStats(makeRequest(EXAM_ID, OTHER_TEACHER_ID), res, assert.fail);

  assert.equal(res.statusCode, 403);
});

test('exam stats fails closed when a legacy exam has no recorded owner', async (t) => {
  mockExam(t, { _id: EXAM_ID });
  const res = makeResponse();

  await getExamStats(makeRequest(), res, assert.fail);

  assert.equal(res.statusCode, 403);
});

test('exam stats aggregates submitted attempts and computes pass threshold', async (t) => {
  mockExam(t, { _id: EXAM_ID, createdBy: TEACHER_ID });
  t.mock.method(Submission, 'aggregate', async (pipeline) => {
    assert.deepEqual(pipeline[0].$match, { exam: EXAM_ID, status: 'submitted' });
    return [{ attempts: 3, average: 7.126, highest: 10, lowest: 2, passed: 2 }];
  });
  const res = makeResponse();

  await getExamStats(makeRequest(), res, assert.fail);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    attempts: 3,
    average: 7.13,
    highest: 10,
    lowest: 2,
    passed: 2,
    passScore: 5,
  });
});

test('exam stats returns zero values when no student has submitted', async (t) => {
  mockExam(t, { _id: EXAM_ID, createdBy: TEACHER_ID });
  t.mock.method(Submission, 'aggregate', async () => []);
  const res = makeResponse();

  await getExamStats(makeRequest(), res, assert.fail);

  assert.deepEqual(res.body, {
    attempts: 0,
    average: 0,
    highest: 0,
    lowest: 0,
    passed: 0,
    passScore: 5,
  });
});
