// SCRIPT TẠM: thêm 1 đề "published" từ các câu hỏi đang có để test làm bài. KHÔNG COMMIT.
// Chỉ INSERT, không xóa gì. Chạy trên database TEST: node seedExamTemp.js
require('dotenv').config();
const mongoose = require('mongoose');
const Exam = require('./models/exam');
const Question = require('./models/Question');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI.trim());

  const teacher = await User.findOne({ role: 'teacher' });
  if (!teacher) throw new Error('Chưa có tài khoản teacher. Đăng ký/seed teacher trước.');

  const questions = await Question.find().limit(5);
  if (questions.length === 0) throw new Error('Chưa có câu hỏi nào trong database.');

  const exam = await Exam.create({
    title: 'Đề mẫu để test làm bài',
    subject: questions[0].subject,
    duration: 10,
    questions: questions.map((q) => q._id),
    createdBy: teacher._id,
    status: 'published',
  });

  console.log(`Đã tạo đề ${exam._id} với ${questions.length} câu, thời lượng ${exam.duration} phút.`);
  await mongoose.disconnect();
})().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect();
  process.exit(1);
});
