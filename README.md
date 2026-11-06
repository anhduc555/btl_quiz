# Thi trắc nghiệm trực tuyến

## Báo cáo tiến trình ngày 07/11/2026

### Phần LÊ ANH ĐỨC: Tài khoản, đăng nhập và khung dự án

#### Công việc đã hoàn thành

- Tạo model `User` với họ tên, email, mật khẩu và vai trò `student`/`teacher`.
- Hash mật khẩu bằng `bcryptjs` trước khi lưu; mật khẩu được ẩn khỏi truy vấn mặc định.
- Hoàn thiện API đăng ký, đăng nhập và phát hành JWT.
- Thêm middleware `protect` để xác thực JWT và `authorize` để kiểm tra vai trò.
- Hoàn thiện API xem/cập nhật hồ sơ, đổi mật khẩu, xem danh sách người dùng và xóa người dùng.
- Tạo hàm `publicUser` để chuẩn hóa dữ liệu người dùng trả về, không gửi mật khẩu cho client.
- Tạo API service phía client để tự gắn Bearer token và xử lý phiên hết hạn.
- Hoàn thiện `AuthContext`, trang đăng nhập, trang đăng ký, trang hồ sơ và Navbar theo vai trò.
- Bổ sung menu Navbar thu gọn trên màn hình nhỏ.

#### Kết quả kiểm tra

- Backend kết nối MongoDB Atlas thành công.
- Đã kiểm tra API bằng Postman: đăng ký hợp lệ (`201`), email trùng (`409`), thiếu dữ liệu (`400`), đăng nhập hợp lệ (`200`), thông tin đăng nhập sai (`401`), API hồ sơ không token (`401`) và có token (`200`).
- Đã kiểm tra cập nhật hồ sơ không cho tự nâng quyền; sai mật khẩu cũ khi đổi mật khẩu trả `400`; đổi mật khẩu thành công và đăng nhập lại trả `200`.
- Token student gọi danh sách người dùng trả `403`; token teacher gọi thành công (`200`). Xóa ID không tồn tại trả `404`, ID sai định dạng trả `400`, xóa user kiểm thử thành công trả `204`.
- Đã kiểm tra trong Atlas: mật khẩu được lưu dưới dạng bcrypt hash.
- Đã đăng nhập giao diện bằng cả hai vai trò và xác nhận Navbar hiển thị menu tương ứng.

#### Việc còn lại

- `UserManagePage` hiện vẫn là trang placeholder; cần làm bảng người dùng và thao tác xóa có xác nhận.
- Route `/exams` hiện mới yêu cầu đăng nhập; cần giới hạn cho vai trò `student`.
- Tailwind CSS chưa được cài; các class tiện ích đang dùng trong một số trang chưa được áp dụng.
- Chưa xác nhận menu/Navbar trên màn hình điện thoại.
- Cần tiếp tục kiểm tra luồng giao diện hồ sơ và tích hợp các phần câu hỏi, đề thi, bài làm.

### Trạng thái Git

Mã nguồn trước báo cáo này đã được push lên nhánh `main` trong commit `cc1d042` (`feat: implement account authentication and profile`).
