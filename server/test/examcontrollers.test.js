const test = require('node:test');
const assert = require('node:assert/strict');
const Exam = require('../models/exam');
const Submission = require('../models/Submission');
const ctrl = require('../controllers/examcontrollers');

const EXAM_ID = '64b000000000000000000002';
const TEACHER_ID = '64b000000000000000000005';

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
    send(body) {
      this.body = body;
      return this;
    },
  };
}

function makeRequest() {
  return { params: { id: EXAM_ID }, user: { _id: TEACHER_ID, role: 'teacher' }, body: {} };
}

function mockUnownedExam(t) {
  const exam = { _id: EXAM_ID, title: 'Legacy exam', async save() {} };
  t.mock.method(Exam, 'findById', () => ({
    populate: async () => exam,
    then(resolve, reject) { return Promise.resolve(exam).then(resolve, reject); },
  }));
  return exam;
}

test('teacher cannot read a legacy exam with no recorded owner', async (t) => {
  mockUnownedExam(t);
  const res = makeResponse();

  await ctrl.getExamById(makeRequest(), res);

  assert.equal(res.statusCode, 403);
});

test('teacher cannot update a legacy exam with no recorded owner', async (t) => {
  const exam = mockUnownedExam(t);
  t.mock.method(exam, 'save', () => assert.fail('must not update an unowned exam'));
  t.mock.method(Submission, 'exists', () => assert.fail('must authorize before checking submissions'));
  const res = makeResponse();

  await ctrl.updateExam(makeRequest(), res);

  assert.equal(res.statusCode, 403);
});

test('teacher cannot delete a legacy exam with no recorded owner', async (t) => {
  mockUnownedExam(t);
  t.mock.method(Submission, 'exists', () => assert.fail('must authorize before checking submissions'));
  const res = makeResponse();

  await ctrl.deleteExam(makeRequest(), res);

  assert.equal(res.statusCode, 403);
});
