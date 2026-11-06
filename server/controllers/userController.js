const User = require('../models/User');
const publicUser = require('../utils/publicUser');

exports.getMe = (req, res) => res.json(publicUser(req.user));

exports.updateMe = async (req, res, next) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Họ tên không được để trống' });
    // Chỉ nhận name. Tuyệt đối không nhận role, email, password ở đây.
    const user = await User.findByIdAndUpdate(req.user._id, { name }, { new: true, runValidators: true });
    res.json(publicUser(user));
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới tối thiểu 6 ký tự' });
    }
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(oldPassword))) {
      return res.status(400).json({ message: 'Mật khẩu cũ không đúng' }); // 400, không phải 401
    }
    user.password = newPassword;
    await user.save(); // hook tự hash
    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (err) { next(err); }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ items: users.map(publicUser), total: users.length });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: 'Không thể tự xóa chính mình' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.status(204).send();
  } catch (err) { next(err); }
};