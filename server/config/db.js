const mongoose = require('mongoose');

module.exports = async () => {
  const uri = process.env.MONGO_URI?.trim();

  if (!uri) {
    throw new Error('Thiếu MONGO_URI. Hãy cấu hình server/.env rồi khởi động lại backend.');
  }

  try {
    await mongoose.connect(uri);
    console.log('Đã kết nối MongoDB');
  } catch (err) {
    console.error('Lỗi kết nối MongoDB:', err.message);

    if (err.code === 'ECONNREFUSED' && /querySrv|SRV/i.test(err.message)) {
      console.error(
        'Không tra được bản ghi DNS SRV của MongoDB Atlas. Kiểm tra Internet/DNS/VPN hoặc lấy URI dạng mongodb:// từ Atlas → Connect → Drivers.'
      );
    } else if (err.code === 'ENOTFOUND' || err.code === 'EAI_AGAIN') {
      console.error('Không phân giải được hostname MongoDB. Kiểm tra DNS, Internet hoặc VPN.');
    } else if (/IP address.*not allowed|whitelist/i.test(err.message)) {
      console.error('Thêm IP hiện tại vào Atlas → Security → Network Access.');
    } else if (/authentication failed|bad auth/i.test(err.message)) {
      console.error('Kiểm tra Database User, mật khẩu và MONGO_URI trong server/.env.');
    }

    throw err;
  }
};
