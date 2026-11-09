# Tiến độ tính năng ngân hàng câu hỏi

## Thông tin chung

- Nhánh làm việc: `feature/questions-api`
- Phạm vi: model và seed câu hỏi, API Express, giao diện React cho giảng viên.
- Database phát triển đã dùng khi seed: `quiz_dev_dang`. Mỗi thành viên cần dùng URI và database phát triển riêng trong `.env`; không chia sẻ hoặc commit thông tin kết nối.
- Trạng thái Git tại thời điểm ghi nhận: các thay đổi của tính năng đang ở worktree, chưa commit hoặc push trên nhánh hiện tại.

## Tiến độ giai đoạn 1: schema và dữ liệu mẫu

- Tạo `server/models/Question.js` theo schema thống nhất: nội dung, bốn đáp án, chỉ số đáp án đúng, môn, độ khó, người tạo và timestamps.
- Thêm `server/seed.js` với 30 câu hỏi tiếng Việt thuộc ba môn, mỗi môn 10 câu và có đủ ba độ khó.
- Thêm lệnh `npm run seed` trong `server/package.json`.
- Seed dùng upsert để chạy lặp không tạo câu hỏi trùng. Vị trí đáp án đúng phân bố gần đều giữa các lựa chọn.
- Đã chạy seed trên database phát triển và xác nhận có 30 câu; chạy lần hai không tăng số lượng.

## Tiến độ giai đoạn 2: API câu hỏi

Đã triển khai các endpoint:

| Method | Endpoint | Chức năng |
|---|---|---|
| `GET` | `/api/questions` | Lọc theo môn và phân trang; trả `{ items, total, page }` |
| `GET` | `/api/questions/subjects` | Lấy các môn học hiện có |
| `GET` | `/api/questions/:id` | Lấy chi tiết một câu hỏi |
| `POST` | `/api/questions` | Kiểm tra dữ liệu ở server rồi tạo câu hỏi |
| `PUT` | `/api/questions/:id` | Kiểm tra dữ liệu rồi cập nhật câu hỏi |
| `DELETE` | `/api/questions/:id` | Xóa câu hỏi; trả `409` nếu câu đang được đề thi sử dụng |

- Route `/subjects` được khai báo trước `/:id`.
- Request tạo/cập nhật chỉ nhận các trường được phép; `createdBy` lấy từ `req.user?._id`, không nhận từ body.
- Lỗi ID sai định dạng được chuyển tới error handler hiện có; lỗi chưa lường trước cũng được chuyển bằng `next(err)`.
- Route đã được đăng ký tại `server/server.js`.
- Các handler đã được kiểm tra bằng test cô lập cho lọc/phân trang, validation, tạo/cập nhật/xóa, status code và trường hợp đề thi đang tham chiếu câu hỏi.
- Người thực hiện đã xác nhận hoàn tất lượt kiểm tra Postman cho các API ở giai đoạn này. Cần chạy lại trên môi trường của nhóm khi tích hợp hoặc thay đổi backend.

## Giao diện ngân hàng câu hỏi

- Thêm service dùng Axios instance chung của client, không tạo instance mới.
- Trang danh sách hỗ trợ lọc môn, phân trang, trạng thái tải/lỗi/rỗng, xóa có xác nhận, bảng trên màn hình rộng và thẻ trên màn hình hẹp.
- Form dùng chung cho thêm/sửa, tải dữ liệu cũ khi sửa, kiểm tra đầu vào và hiển thị lỗi API.
- Giữ nguyên URL `/teacher/questions` và `ProtectedRoute` đang có; thay nội dung Placeholder ở route này. Thêm `/teacher/questions/new` và `/teacher/questions/:id/edit`.
- Các route của phần khác không được thay đổi.
- Đã kiểm tra build, lint riêng các file của tính năng, và hiển thị danh sách/form trên trình duyệt ở chiều rộng 375px. Lint toàn client còn báo các lỗi có sẵn trong `AuthContext.jsx` và `UserManagePage.jsx`, không thuộc phần này.

## File thuộc tính năng

- `server/models/Question.js`
- `server/seed.js`
- `server/package.json`
- `server/controllers/questionController.js`
- `server/routes/questionRoutes.js`
- `server/server.js`
- `client/src/services/questionService.js`
- `client/src/components/Pagination.jsx`
- `client/src/components/QuestionForm.jsx`
- `client/src/pages/QuestionListPage.jsx`
- `client/src/pages/QuestionFormPage.jsx`
- `client/src/App.jsx`

## Việc tiếp theo

1. Kiểm tra lại luồng thêm, sửa, lọc và xóa trên môi trường tích hợp, dùng câu hỏi thử nghiệm phù hợp.
2. Xác nhận với nhóm cách bảo vệ endpoint câu hỏi bằng middleware `protect` và `authorize('teacher')`; phần phân quyền chưa được gắn trong giai đoạn này.
3. Sau khi xác nhận trạng thái và phạm vi, tạo commit trên `feature/questions-api`, rồi push nhánh riêng để trưởng nhóm xem. Không merge vào `main` nếu chưa được nhóm chấp thuận.
