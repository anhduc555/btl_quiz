# Checklist kiểm tra API câu hỏi

Nhánh: `feature/questions-409`  
Commit lúc lập checklist: `962158b`

## Chuẩn bị dữ liệu và Postman

Chạy local server và dùng bộ dữ liệu có tiền tố `[TEST-API]`. Script chuẩn bị tạo đúng một câu chưa dùng, một câu nằm trong một đề và một câu nằm trong bốn đề. Mỗi đề thử có đủ `title`, `subject`, `duration`, `questions`, `createdBy`, `status` theo model Exam hiện tại.

| Dữ liệu cần có | Dùng cho |
|---|---|
| Tài khoản teacher `test-api-teacher@quiz.local` | Đăng nhập và gọi các route quản lý câu hỏi |
| Tài khoản student `test-api-student@quiz.local` | Kiểm tra quyền 403 |
| Một câu hỏi chưa dùng | Chi tiết, sửa đáp án, xóa thành công |
| Một câu hỏi đang nằm trong 1 đề `[TEST-API]` | Sửa/xóa bị chặn 409 |
| Một câu hỏi đang nằm trong 4 đề `[TEST-API]` có tên khác nhau | Kiểm tra message liệt kê 3 tên và số đề còn lại |

Mật khẩu ngẫu nhiên chỉ được lưu ở `server/scripts-local/test-credentials.json` trên máy cá nhân; file này nằm trong thư mục local bị loại khỏi Git. Không chép mật khẩu, token hay URI kết nối vào checklist hoặc ảnh Postman.

| Biến Postman | Giá trị |
|---|---|
| `baseUrl` | `http://localhost:5000` (hoặc cổng local đang chạy) |
| `teacherToken` | Token lấy từ đăng nhập tài khoản teacher thử |
| `studentToken` | Token lấy từ đăng nhập tài khoản student thử |
| `unusedQuestionId` | ID câu `[TEST-API]` chưa dùng |
| `usedQuestionId` | ID câu `[TEST-API]` trong đúng một đề |
| `usedInFourExamsQuestionId` | ID câu `[TEST-API]` trong bốn đề |
| `nonexistentQuestionId` | `000000000000000000000000` |

## Lấy token

Auth route được mount tại `/api/auth`; authController nhận `email` và `password`. Gửi request đăng nhập:

```http
POST {{baseUrl}}/api/auth/login
Content-Type: application/json

{
  "email": "test-api-teacher@quiz.local",
  "password": "<đọc cục bộ từ test-credentials.json>"
}
```

Đăng nhập student tương tự, dùng `test-api-student@quiz.local`. Response thành công có `token` và `user`; không dán response đầy đủ vào báo cáo. Trong tab **Tests** của request login teacher, lưu token:

```javascript
pm.environment.set("teacherToken", pm.response.json().token);
```

Trong request login student:

```javascript
pm.environment.set("studentToken", pm.response.json().token);
```

Với request cần quyền teacher, đặt header `Authorization: Bearer {{teacherToken}}`; với kiểm tra role student, dùng `Authorization: Bearer {{studentToken}}`. Không cần Authorization khi thử không token.

## TẠO — `POST /api/questions`

Body hợp lệ mẫu: `{"content":"[TEST-API] Câu mới","options":["A","B","C","D"],"correctIndex":0,"subject":"[TEST-API] Môn","difficulty":"medium"}`. Tất cả request dưới đây cần Bearer teacher token.

| STT | Mô tả | Method và đường dẫn | Header/Body mẫu | Mã mong đợi | Kết quả mong đợi | Kết quả thực tế | Đạt/Không | Bằng chứng (tên ảnh Postman) |
|---:|---|---|---|---:|---|---|---|---|
| 1 | Tạo đúng | `POST {{baseUrl}}/api/questions` | Bearer teacher; body hợp lệ mẫu | 201 | Trả câu hỏi mới; `createdBy` là teacher trong token | | | |
| 2 | Thiếu content | `POST {{baseUrl}}/api/questions` | Body mẫu, `content` bỏ trống | 400 | `{ "message": "Nội dung câu hỏi không được để trống" }` | | | |
| 3 | Chỉ có 3 đáp án | `POST {{baseUrl}}/api/questions` | Body mẫu, `options:["A","B","C"]` | 400 | `{ "message": "Câu hỏi phải có đúng 4 đáp án không được để trống" }` | | | |
| 4 | Một đáp án rỗng | `POST {{baseUrl}}/api/questions` | Body mẫu, `options:["A","","C","D"]` | 400 | `{ "message": "Câu hỏi phải có đúng 4 đáp án không được để trống" }` | | | |
| 5 | `correctIndex=4` | `POST {{baseUrl}}/api/questions` | Body mẫu, `correctIndex:4` | 400 | `{ "message": "Đáp án đúng phải là số nguyên từ 0 đến 3" }` | | | |
| 6 | `correctIndex=1.5` | `POST {{baseUrl}}/api/questions` | Body mẫu, `correctIndex:1.5` | 400 | `{ "message": "Đáp án đúng phải là số nguyên từ 0 đến 3" }` | | | |
| 7 | Difficulty sai | `POST {{baseUrl}}/api/questions` | Body mẫu, `difficulty:"expert"` | 400 | `{ "message": "Độ khó phải là easy, medium hoặc hard" }` | | | |
| 8 | Subject rỗng | `POST {{baseUrl}}/api/questions` | Body mẫu, `subject:" "` | 400 | `{ "message": "Môn học không được để trống" }` | | | |
| 9 | Gửi `createdBy` giả | `POST {{baseUrl}}/api/questions` | Body hợp lệ + `createdBy` là ID student | 201 | Trường gửi thêm bị bỏ qua; `createdBy` lấy từ teacher token | | | |

## DANH SÁCH — `GET /api/questions`

| STT | Mô tả | Method và đường dẫn | Header/Body mẫu | Mã mong đợi | Kết quả mong đợi | Kết quả thực tế | Đạt/Không | Bằng chứng (tên ảnh Postman) |
|---:|---|---|---|---:|---|---|---|---|
| 10 | Mặc định | `GET {{baseUrl}}/api/questions` | Bearer teacher | 200 | `{items,total,page}`; page mặc định 1, limit nội bộ mặc định 10 | | | |
| 11 | Trang 2 | `GET {{baseUrl}}/api/questions?page=2` | Bearer teacher | 200 | `page` là 2 | | | |
| 12 | Limit 100 | `GET {{baseUrl}}/api/questions?limit=100` | Bearer teacher | 200 | Limit dùng là 100 | | | |
| 13 | Limit 0 | `GET {{baseUrl}}/api/questions?limit=0` | Bearer teacher | 200 | Giá trị bị ép thành 1 (min 1) | | | |
| 14 | Limit 1000 | `GET {{baseUrl}}/api/questions?limit=1000` | Bearer teacher | 200 | Giá trị bị ép thành 100 (max 100) | | | |
| 15 | Lọc môn có kết quả | `GET {{baseUrl}}/api/questions?subject=[TEST-API]%20Ki%E1%BB%83m%20th%E1%BB%AD%20API` | Bearer teacher | 200 | Các item thuộc đúng subject đã lọc | | | |
| 16 | Subject không có kết quả | `GET {{baseUrl}}/api/questions?subject=[TEST-API]%20KhongTonTai` | Bearer teacher | 200 | `items: []`, `total: 0` | | | |
| 17 | Danh sách subject | `GET {{baseUrl}}/api/questions/subjects` | Bearer teacher | 200 | Trả mảng subject; route `/subjects` được khai báo trước `/:id` | | | |

## CHI TIẾT — `GET /api/questions/:id`

| STT | Mô tả | Method và đường dẫn | Header/Body mẫu | Mã mong đợi | Kết quả mong đợi | Kết quả thực tế | Đạt/Không | Bằng chứng (tên ảnh Postman) |
|---:|---|---|---|---:|---|---|---|---|
| 18 | ID đúng | `GET {{baseUrl}}/api/questions/{{unusedQuestionId}}` | Bearer teacher | 200 | Trả câu hỏi | | | |
| 19 | ID hợp lệ nhưng không tồn tại | `GET {{baseUrl}}/api/questions/{{nonexistentQuestionId}}` | Bearer teacher | 404 | `{ "message": "Không tìm thấy câu hỏi" }` | | | |
| 20 | ID sai định dạng | `GET {{baseUrl}}/api/questions/sai-dinh-dang` | Bearer teacher | 400 | `{ "message": "ID không hợp lệ" }` | | | |

## SỬA — `PUT /api/questions/:id`

Body PUT cần có các trường câu hỏi hợp lệ (`content`, đủ 4 `options`, `correctIndex`, `subject`, `difficulty`). `createdBy` không thuộc tập trường cập nhật được controller sử dụng.

| STT | Mô tả | Method và đường dẫn | Header/Body mẫu | Mã mong đợi | Kết quả mong đợi | Kết quả thực tế | Đạt/Không | Bằng chứng (tên ảnh Postman) |
|---:|---|---|---|---:|---|---|---|---|
| 21 | Sửa hợp lệ câu chưa dùng | `PUT {{baseUrl}}/api/questions/{{unusedQuestionId}}` | Bearer teacher; body đầy đủ hợp lệ | 200 | Trả câu đã cập nhật | | | |
| 22 | Dữ liệu sai | `PUT {{baseUrl}}/api/questions/{{unusedQuestionId}}` | Bearer teacher; `content:""` | 400 | `{ "message": "Nội dung câu hỏi không được để trống" }` | | | |
| 23 | ID hợp lệ nhưng không tồn tại | `PUT {{baseUrl}}/api/questions/{{nonexistentQuestionId}}` | Bearer teacher; body hợp lệ | 404 | `{ "message": "Không tìm thấy câu hỏi" }` | | | |
| 24 | Đang dùng, đổi correctIndex | `PUT {{baseUrl}}/api/questions/{{usedQuestionId}}` | Bearer teacher; body hiện tại nhưng đổi `correctIndex` | 409 | `{ "message": "Câu hỏi đang được dùng trong đề nên không thể đổi đáp án. Hãy tạo câu hỏi mới." }` | | | |
| 25 | Đang dùng, đổi thứ tự options | `PUT {{baseUrl}}/api/questions/{{usedQuestionId}}` | Bearer teacher; đảo thứ tự phần tử `options`, giữ các trường khác | 409 | Cùng message 409 ở dòng 24 | | | |
| 26 | Đang dùng, chỉ đổi content | `PUT {{baseUrl}}/api/questions/{{usedQuestionId}}` | Bearer teacher; giữ options/correctIndex, đổi content | 200 | Cập nhật content | | | |
| 27 | Đang dùng, giữ nguyên options và correctIndex | `PUT {{baseUrl}}/api/questions/{{usedQuestionId}}` | Bearer teacher; gửi lại đúng thứ tự options và cùng giá trị số correctIndex | 200 | Không báo 409 oan | | | |
| 28 | Chưa dùng, đổi correctIndex | `PUT {{baseUrl}}/api/questions/{{unusedQuestionId}}` | Bearer teacher; body hợp lệ, đổi correctIndex | 200 | Cập nhật đáp án | | | |
| 29 | Gửi createdBy khác | `PUT {{baseUrl}}/api/questions/{{unusedQuestionId}}` | Bearer teacher; body hợp lệ + `createdBy` là ID student | 200 | Câu hỏi cập nhật, `createdBy` trong DB không đổi | | | |
| 30 | ID sai định dạng | `PUT {{baseUrl}}/api/questions/sai-dinh-dang` | Bearer teacher; body hợp lệ | 400 | `{ "message": "ID không hợp lệ" }` | | | |

## XÓA — `DELETE /api/questions/:id`

| STT | Mô tả | Method và đường dẫn | Header/Body mẫu | Mã mong đợi | Kết quả mong đợi | Kết quả thực tế | Đạt/Không | Bằng chứng (tên ảnh Postman) |
|---:|---|---|---|---:|---|---|---|---|
| 31 | Xóa câu chưa dùng | `DELETE {{baseUrl}}/api/questions/{{unusedQuestionId}}` | Bearer teacher | 204 | Không có response body; câu bị xóa | | | |
| 32 | ID hợp lệ nhưng không tồn tại | `DELETE {{baseUrl}}/api/questions/{{nonexistentQuestionId}}` | Bearer teacher | 404 | `{ "message": "Không tìm thấy câu hỏi" }` | | | |
| 33 | ID sai định dạng | `DELETE {{baseUrl}}/api/questions/sai-dinh-dang` | Bearer teacher | 400 | `{ "message": "ID không hợp lệ" }` | | | |
| 34 | Câu đang nằm trong 1 đề | `DELETE {{baseUrl}}/api/questions/{{usedQuestionId}}` | Bearer teacher | 409 | `{ "message": "Câu hỏi đang được dùng trong đề: [TEST-API] Đề 1 câu. Hãy gỡ câu hỏi khỏi đề trước khi xóa." }`; xác nhận câu vẫn còn trong DB | | | |
| 35 | Câu đang nằm trong 4 đề | `DELETE {{baseUrl}}/api/questions/{{usedInFourExamsQuestionId}}` | Bearer teacher | 409 | `{ "message": "Câu hỏi đang được dùng trong đề: [TEST-API] Đề 4 câu 1, [TEST-API] Đề 4 câu 2, [TEST-API] Đề 4 câu 3 và 1 đề khác. Hãy gỡ câu hỏi khỏi đề trước khi xóa." }`; câu vẫn còn trong DB | | | |

## QUYỀN

`questionRoutes.js` áp dụng `protect` và `authorize('teacher')` ở router-level, do đó cùng quy tắc cho GET, POST, PUT, DELETE. Để kiểm tra quyền thành công mà không làm mất fixture, dùng POST với body thử có tiền tố `[TEST-API]`, PUT trên câu chưa dùng, và DELETE trên câu đang được dùng (quyền qua được, sau đó nghiệp vụ trả 409). Với mỗi Method, thay `:id` bằng fixture thích hợp.

| STT | Mô tả | Method và đường dẫn | Header/Body mẫu | Mã mong đợi | Kết quả mong đợi | Kết quả thực tế | Đạt/Không | Bằng chứng (tên ảnh Postman) |
|---:|---|---|---|---:|---|---|---|---|
| 36 | Không token, kiểm tra GET/POST/PUT/DELETE | Mỗi route đại diện tương ứng `/api/questions` hoặc `/api/questions/:id` | Không Authorization; POST/PUT có body hợp lệ nếu cần | 401 | `{ "message": "Chưa đăng nhập" }` | | | |
| 37 | Token sai hoặc hết hạn, kiểm tra GET/POST/PUT/DELETE | Mỗi route đại diện tương ứng | `Authorization: Bearer invalid-token` | 401 | `{ "message": "Phiên đăng nhập không hợp lệ hoặc đã hết hạn" }` | | | |
| 38 | Token student, kiểm tra GET/POST/PUT/DELETE | Mỗi route đại diện tương ứng | `Authorization: Bearer {{studentToken}}` | 403 | `{ "message": "Bạn không có quyền thực hiện thao tác này" }` | | | |
| 39 | Token teacher, kiểm tra GET/POST/PUT/DELETE | GET list; POST body hợp lệ; PUT câu chưa dùng; DELETE câu đang dùng | `Authorization: Bearer {{teacherToken}}` | 200 / 201 / 200 / 409 | Được phép vào controller; DELETE đang dùng trả 409 từ kiểm tra liên kết đề | | | |

## Ghi chú

- Checklist dựa trên mã hiện tại ở `server/routes/questionRoutes.js`, `server/controllers/questionController.js`, `server/middleware/auth.js`, `server/middleware/errorHandler.js`, `server/models/exam.js`, `server/models/Question.js`, `server/models/User.js`, `server/routes/authRoutes.js`, `server/controllers/authController.js` và `server/seed.js`.
- Student không được gọi trực tiếp Question API nên không nhận response chứa `correctIndex`; khi làm bài, ứng dụng cần lấy câu hỏi từ API đề/bài thi đã lọc đáp án đúng.
- Giới hạn dữ liệu: controller kiểm tra đề trước khi cập nhật đáp án hoặc xóa, nhưng thao tác kiểm tra và ghi không nằm trong transaction. Có thể có race condition nếu đề được gắn câu hỏi đồng thời với request sửa/xóa; xác suất thấp trong thao tác bình thường.
- Giới hạn kiểm chứng phân trang: mã ép `limit` trong khoảng 1–100. Với tập dữ liệu dưới 100 câu, response của `limit=1000` không tự chứng minh giới hạn trên; muốn kiểm chứng số lượng tối đa cần hơn 100 câu thử có tiền tố `[TEST-API]`.
- Xóa fixture đang dùng phải nhận 409 và giữ nguyên câu hỏi trong DB. Chỉ chạy cleanup trên dữ liệu `[TEST-API]` sau khi đã xác nhận; không xóa dữ liệu khác.
