function sameId(left, right) {
  return left != null && right != null && String(left) === String(right);
}

/**
 * A student may view their own submission. A teacher may view a student's
 * submission only when the teacher owns the related exam.
 */
function canViewSubmission({ viewerId, viewerRole, submissionUserId, examOwnerId }) {
  if (sameId(viewerId, submissionUserId)) return true;
  return viewerRole === 'teacher' && sameId(viewerId, examOwnerId);
}

module.exports = { canViewSubmission };
