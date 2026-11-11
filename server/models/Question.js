const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Nội dung câu hỏi không được để trống'],
    trim: true,
  },
  options: {
    type: [{
      type: String,
      required: [true, 'Đáp án không được để trống'],
      trim: true,
    }],
    required: [true, 'Câu hỏi phải có đủ 4 đáp án'],
    validate: {
      validator: (options) =>
        Array.isArray(options) &&
        options.length === 4 &&
        Array.from(options).every(
          (option) => typeof option === 'string' && option.trim().length > 0,
        ),
      message: 'Câu hỏi phải có đúng 4 đáp án không được để trống',
    },
  },
  correctIndex: {
    type: Number,
    required: [true, 'Vui lòng chọn đáp án đúng'],
    min: [0, 'Đáp án đúng phải từ 0 đến 3'],
    max: [3, 'Đáp án đúng phải từ 0 đến 3'],
    validate: {
      validator: Number.isInteger,
      message: 'Đáp án đúng phải là số nguyên từ 0 đến 3',
    },
  },
  subject: {
    type: String,
    required: [true, 'Môn học không được để trống'],
    trim: true,
  },
  difficulty: {
    type: String,
    enum: {
      values: ['easy', 'medium', 'hard'],
      message: 'Độ khó phải là easy, medium hoặc hard',
    },
    default: 'medium',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
