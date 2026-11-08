require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
// Các bạn khác thêm dòng app.use của mình tại đây:
// app.use('/api/questions', require('./routes/questionRoutes'));
// app.use('/api/exams', require('./routes/examRoutes'));
// app.use('/api/submissions', require('./routes/submissionRoutes'));

app.use((req, res) => res.status(404).json({ message: 'Không tìm thấy đường dẫn' }));
app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 5000, () => console.log('Server đang chạy'));
  })
  .catch(() => {
    process.exitCode = 1;
  });
