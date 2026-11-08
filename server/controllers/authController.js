const jwt = require('jsonwebtoken');
const User = require('../models/User');
const publicUser = require('../utils/publicUser');

const signToken = (user) =>
  jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

exports.register = async (req, res, next) => {
  try {
    const { name, password } = req.body;
    const email = (req.body.email || '').toLowerCase().trim();

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Vui lòng nhập đủ họ tên, email, mật khẩu',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Mật khẩu tối thiểu 6 ký tự',
      });
    }

    if (await User.findOne({ email })) {
      return res.status(409).json({
        message: 'Email đã được đăng ký',
      });
    }

    // Không nhận role từ request; model tự đặt mặc định là student.
    const user = await User.create({ name, email, password });

    return res.status(201).json({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { password } = req.body;
    const email = (req.body.email || '').toLowerCase().trim();

    if (!email || !password) {
      return res.status(400).json({
        message: 'Vui lòng nhập email và mật khẩu',
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Sai email hoặc mật khẩu',
      });
    }

    return res.json({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    return next(err);
  }
};