const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  content: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctIndex: { type: Number, required: true, min: 0, max: 3 },
  explanation: { type: String, default: '' },
  subject: { type: String, default: 'Toán' }
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);