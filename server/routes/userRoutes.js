const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMe,
  updateMe,
  changePassword,
  getUsers,
  deleteUser,
} = require('../controllers/userController');

router.use(protect);

router.get('/me', getMe);
router.put('/me', updateMe);
router.put('/me/password', changePassword);
router.get('/', authorize('teacher'), getUsers);
router.delete('/:id', authorize('teacher'), deleteUser);

module.exports = router;