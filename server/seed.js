require('dotenv').config();

const crypto = require('crypto');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Question = require('./models/Question');
const User = require('./models/User');

const questions = [
  {
    subject: 'Lập trình Web',
    difficulty: 'easy',
    content: 'Phần tử HTML nào thường chứa nội dung chính của một trang?',
    answer: '<main>',
    distractors: ['<aside>', '<footer>', '<nav>'],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'medium',
    content: 'Với CSS box-sizing: border-box, chiều rộng phần tử bao gồm những gì?',
    answer: 'Nội dung, padding và border',
    distractors: [
      'Chỉ nội dung và padding',
      'Chỉ nội dung và border',
      'Nội dung, padding, border và margin',
    ],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'easy',
    content: 'Phương thức HTTP nào thường được dùng để đọc dữ liệu từ máy chủ?',
    answer: 'GET',
    distractors: ['POST', 'PATCH', 'DELETE'],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'medium',
    content: 'Khai báo const trong JavaScript có ý nghĩa chính nào?',
    answer: 'Không thể gán lại biến đó sang một giá trị khác',
    distractors: [
      'Giá trị của mọi đối tượng được khai báo đều bất biến',
      'Biến chỉ tồn tại bên trong một vòng lặp',
      'Biến được tự động chuyển thành chuỗi',
    ],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'medium',
    content: 'Toán tử === trong JavaScript so sánh như thế nào?',
    answer: 'So sánh giá trị mà không tự ép kiểu dữ liệu',
    distractors: [
      'Chỉ so sánh kiểu dữ liệu',
      'Tự ép kiểu rồi mới so sánh giá trị',
      'So sánh hai biến có cùng tên hay không',
    ],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'easy',
    content: 'DOM biểu diễn tài liệu HTML trong trình duyệt dưới dạng nào?',
    answer: 'Một cây các nút có thể được truy cập và cập nhật bằng mã',
    distractors: [
      'Một tệp ảnh tĩnh không thể thay đổi',
      'Một bảng chỉ chứa các quy tắc CSS',
      'Một giao thức truyền dữ liệu giữa máy chủ',
    ],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'medium',
    content: 'Trong Flexbox, giá trị mặc định của flex-direction là gì?',
    answer: 'row',
    distractors: ['column', 'row-reverse', 'column-reverse'],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'easy',
    content: 'Dữ liệu gửi bằng yêu cầu HTTP POST thường được đặt ở đâu?',
    answer: 'Trong phần thân (body) của yêu cầu',
    distractors: [
      'Trong tên miền của URL',
      'Trong mã trạng thái HTTP',
      'Trong tiêu đề Referer bắt buộc',
    ],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'hard',
    content: 'Media query trong CSS chủ yếu được dùng để làm gì?',
    answer: 'Áp dụng kiểu dựa trên đặc điểm môi trường như độ rộng màn hình',
    distractors: [
      'Gửi truy vấn trực tiếp tới cơ sở dữ liệu',
      'Biến CSS thành mã JavaScript',
      'Mã hóa nội dung HTML trước khi tải trang',
    ],
  },
  {
    subject: 'Lập trình Web',
    difficulty: 'hard',
    content: 'Thẻ script có thuộc tính defer thường chạy vào thời điểm nào?',
    answer: 'Sau khi HTML được phân tích xong và trước sự kiện DOMContentLoaded',
    distractors: [
      'Trước khi trình duyệt bắt đầu phân tích HTML',
      'Ngay lập tức và chặn việc phân tích HTML',
      'Chỉ sau khi người dùng nhấn vào trang',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'easy',
    content: 'Khóa chính (primary key) của một bảng dùng để làm gì?',
    answer: 'Xác định duy nhất mỗi bản ghi trong bảng',
    distractors: [
      'Sắp xếp bản ghi theo thứ tự nhập',
      'Mã hóa toàn bộ dữ liệu của bảng',
      'Lưu mật khẩu của người dùng',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'medium',
    content: 'Khóa ngoại (foreign key) thường dùng để biểu diễn điều gì?',
    answer: 'Mối liên hệ tới một bản ghi ở bảng khác',
    distractors: [
      'Thứ tự vật lý của các cột trong bảng',
      'Một bản sao lưu của toàn bộ cơ sở dữ liệu',
      'Một giá trị chỉ dùng để tăng tốc sắp xếp',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'medium',
    content: 'Một mục tiêu cơ bản của chuẩn hóa cơ sở dữ liệu là gì?',
    answer: 'Giảm dữ liệu dư thừa và các bất thường khi cập nhật',
    distractors: [
      'Gộp mọi bảng thành một bảng duy nhất',
      'Lưu mọi giá trị dưới dạng văn bản',
      'Loại bỏ tất cả khóa ngoại khỏi hệ thống',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'easy',
    content: 'Câu lệnh SQL nào dùng để truy vấn các cột dữ liệu?',
    answer: 'SELECT',
    distractors: ['INSERT', 'UPDATE', 'DROP'],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'medium',
    content: 'Trong truy vấn SQL, mệnh đề WHERE thường có tác dụng gì?',
    answer: 'Lọc các dòng theo điều kiện',
    distractors: [
      'Đặt bí danh cho tên cơ sở dữ liệu',
      'Tạo một bảng mới',
      'Định nghĩa quyền đăng nhập vào máy chủ',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'medium',
    content: 'LEFT JOIN thường trả về những dòng nào?',
    answer: 'Mọi dòng bên trái và dữ liệu khớp ở bên phải nếu có',
    distractors: [
      'Chỉ các dòng khớp ở cả hai bảng',
      'Mọi dòng bên phải và dữ liệu khớp bên trái',
      'Chỉ các dòng không khớp ở cả hai bảng',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'easy',
    content: 'Một chỉ mục (index) trong cơ sở dữ liệu thường giúp ích gì?',
    answer: 'Tìm kiếm một số dữ liệu nhanh hơn',
    distractors: [
      'Tự động sửa mọi dữ liệu nhập sai',
      'Loại bỏ nhu cầu kiểm tra quyền truy cập',
      'Bảo đảm mọi truy vấn đều không cần bộ nhớ',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'medium',
    content: 'Tính nguyên tử (Atomicity) trong ACID có nghĩa là gì?',
    answer: 'Giao dịch hoàn tất toàn bộ hoặc không có thay đổi nào được áp dụng',
    distractors: [
      'Giao dịch luôn chạy nhanh nhất có thể',
      'Dữ liệu được lưu thành nhiều bản sao',
      'Mọi giao dịch đều được thực hiện đồng thời',
    ],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'hard',
    content: 'Cách nào thường dùng để kiểm tra một cột SQL có giá trị NULL?',
    answer: 'IS NULL',
    distractors: ['= NULL', '== NULL', 'LIKE NULL'],
  },
  {
    subject: 'Cơ sở dữ liệu',
    difficulty: 'hard',
    content: 'Cách nào giúp giảm nguy cơ SQL injection khi truy vấn dữ liệu người dùng?',
    answer: 'Dùng truy vấn tham số hóa thay vì nối chuỗi đầu vào vào câu SQL',
    distractors: [
      'Chỉ ẩn thông báo lỗi trên giao diện',
      'Chuyển mọi đầu vào thành chữ thường',
      'Đặt tên bảng khó đoán hơn',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'easy',
    content: 'DNS chủ yếu hỗ trợ chuyển đổi thông tin nào?',
    answer: 'Tên miền thành các bản ghi như địa chỉ IP',
    distractors: [
      'Địa chỉ MAC thành mật khẩu Wi-Fi',
      'Mã nguồn thành trang HTML',
      'Số cổng thành tên người dùng',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'medium',
    content: 'Đặc điểm nào phù hợp với TCP?',
    answer: 'Thiết lập kết nối và cung cấp luồng dữ liệu tin cậy, có thứ tự',
    distractors: [
      'Không bao giờ cần xác nhận dữ liệu',
      'Chỉ truyền được trong mạng nội bộ',
      'Luôn gửi từng gói tin mà không theo dõi thứ tự',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'easy',
    content: 'UDP khác TCP ở đặc điểm phổ biến nào?',
    answer: 'Không thiết lập kết nối và không bảo đảm giao nhận, thứ tự gói tin',
    distractors: [
      'Luôn bảo đảm mọi gói tin đến đúng thứ tự',
      'Chỉ hoạt động trên mạng cáp quang',
      'Không sử dụng số cổng',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'medium',
    content: 'Router thường chuyển tiếp gói tin giữa các mạng dựa chủ yếu vào thông tin nào?',
    answer: 'Địa chỉ IP và bảng định tuyến',
    distractors: [
      'Tên hiển thị của người dùng',
      'Nội dung của tệp HTML',
      'Màu sắc của cáp mạng',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'medium',
    content: 'Địa chỉ MAC thường được sử dụng ở phạm vi nào?',
    answer: 'Giao tiếp lớp liên kết trong một mạng cục bộ',
    distractors: [
      'Định tuyến toàn cầu thay cho mọi địa chỉ IP',
      'Đặt tên miền công khai trên Internet',
      'Mã hóa nội dung của kết nối HTTPS',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'easy',
    content: 'DHCP thường tự động cung cấp thông tin nào cho thiết bị?',
    answer: 'Cấu hình mạng như địa chỉ IP và gateway',
    distractors: [
      'Tài khoản quản trị của mọi máy chủ',
      'Mã nguồn của trang web đang mở',
      'Chứng chỉ TLS riêng cho từng trang',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'medium',
    content: 'HTTPS bảo vệ kết nối HTTP chủ yếu bằng cách nào?',
    answer: 'Sử dụng TLS để mã hóa và xác thực kết nối',
    distractors: [
      'Ẩn địa chỉ IP khỏi mọi thiết bị mạng',
      'Thay thế DNS bằng DHCP',
      'Chỉ nén dữ liệu trước khi gửi',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'hard',
    content: 'Subnet mask IPv4 giúp xác định điều gì?',
    answer: 'Phần bit địa chỉ thuộc mạng và phần thuộc máy chủ',
    distractors: [
      'Mật khẩu đăng nhập router',
      'Tên miền tương ứng với địa chỉ IP',
      'Giao thức mã hóa của trang web',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'medium',
    content: 'NAT thường làm gì khi thiết bị trong mạng riêng truy cập Internet?',
    answer: 'Chuyển đổi địa chỉ IP giữa mạng riêng và địa chỉ bên ngoài',
    distractors: [
      'Tạo khóa chính cho cơ sở dữ liệu',
      'Chuyển HTTP thành ngôn ngữ HTML',
      'Cấp phát địa chỉ MAC mới cho máy chủ Internet',
    ],
  },
  {
    subject: 'Mạng máy tính',
    difficulty: 'hard',
    content: 'Bản ghi DNS có TTL cho biết điều gì?',
    answer: 'Khoảng thời gian bản ghi có thể được lưu trong bộ nhớ đệm',
    distractors: [
      'Thời gian một gói TCP được truyền trên dây',
      'Số thiết bị tối đa của mạng con',
      'Thời hạn sử dụng của địa chỉ MAC',
    ],
  },
];

const seedTeacherEmail = 'seed.teacher@quiz.local';

async function getSeedTeacher() {
  const existingUser = await User.findOne({ email: seedTeacherEmail });
  if (existingUser) {
    if (existingUser.role === 'teacher') return existingUser;

    throw new Error(
      `Email ${seedTeacherEmail} đã được dùng cho tài khoản không phải teacher`,
    );
  }

  return User.create({
    name: 'Giảng viên dữ liệu mẫu',
    email: seedTeacherEmail,
    password: crypto.randomBytes(32).toString('hex'),
    role: 'teacher',
  });
}

async function runSeed() {
  let connected = false;

  try {
    await connectDB();
    connected = true;

    const teacher = await getSeedTeacher();
    const operations = questions.map((question, index) => {
      const correctIndex = index % 4;
      const options = [...question.distractors];
      options.splice(correctIndex, 0, question.answer);

      const data = {
        content: question.content,
        options,
        correctIndex,
        subject: question.subject,
        difficulty: question.difficulty,
        createdBy: teacher._id,
      };

      return {
        updateOne: {
          filter: {
            subject: data.subject,
            content: data.content,
            createdBy: data.createdBy,
          },
          update: { $set: data },
          upsert: true,
        },
      };
    });

    const result = await Question.bulkWrite(operations);
    console.log(
      `Đã seed ${questions.length} câu hỏi (${result.upsertedCount} câu mới, ${result.modifiedCount} câu được cập nhật).`,
    );
    console.log(`Người tạo dữ liệu mẫu: ${teacher.email}`);
  } catch (err) {
    console.error('Lỗi seed dữ liệu:', err.message);
    process.exitCode = 1;
  } finally {
    if (connected) {
      try {
        await mongoose.disconnect();
      } catch (err) {
        console.error('Lỗi đóng kết nối MongoDB:', err.message);
        process.exitCode = 1;
      }
    }
  }
}

if (require.main === module) {
  runSeed();
}

module.exports = questions;
