const test = require('node:test');
const assert = require('node:assert/strict');
const { canViewSubmission } = require('../utils/submissionAccess');

test('student can view their own submission', () => {
  assert.equal(
    canViewSubmission({
      viewerId: 'student-1',
      viewerRole: 'student',
      submissionUserId: 'student-1',
      examOwnerId: 'teacher-1',
    }),
    true,
  );
});

test('student cannot view another student submission', () => {
  assert.equal(
    canViewSubmission({
      viewerId: 'student-2',
      viewerRole: 'student',
      submissionUserId: 'student-1',
      examOwnerId: 'teacher-1',
    }),
    false,
  );
});

test('teacher can view a submission for an exam they own', () => {
  assert.equal(
    canViewSubmission({
      viewerId: 'teacher-1',
      viewerRole: 'teacher',
      submissionUserId: 'student-1',
      examOwnerId: 'teacher-1',
    }),
    true,
  );
});

test('teacher cannot view a submission for another teacher exam', () => {
  assert.equal(
    canViewSubmission({
      viewerId: 'teacher-2',
      viewerRole: 'teacher',
      submissionUserId: 'student-1',
      examOwnerId: 'teacher-1',
    }),
    false,
  );
});

test('teacher cannot view a legacy submission without a known exam owner', () => {
  assert.equal(
    canViewSubmission({
      viewerId: 'teacher-1',
      viewerRole: 'teacher',
      submissionUserId: 'student-1',
      examOwnerId: null,
    }),
    false,
  );
});
