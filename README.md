# Web thi trắc nghiệm trực tuyến

Hướng dẫn này giúp thành viên clone dự án, cấu hình môi trường riêng, chạy frontend/backend và tiếp tục làm phần được phân công. Hãy làm theo thứ tự; đặc biệt, mỗi người phải tự tạo `.env` trên máy mình và không commit các giá trị bí mật.

## Cập nhật tiến độ ngày 11/11/2026

### Lê Anh Đức (TV-B): hoàn thiện kiểm tra lint phía client

- Tách `AuthContext` và hook `useAuth` thành các module riêng để đáp ứng quy tắc Fast Refresh; cập nhật các trang và component sử dụng hook.
- Điều chỉnh luồng tải danh sách trong `UserManagePage` để cập nhật trạng thái sau khi API phản hồi, đồng thời giữ chức năng thử tải lại.
- Chạy `npm run lint` trong `client`: đạt.
- Chạy `npm run build` trong `client`: đạt.
- `git diff --check` không còn báo trailing whitespace. Git có thể hiện cảnh báo LF/CRLF trên Windows; cảnh báo này không làm lint hoặc build thất bại.

#### Trạng thái Git

- Thay đổi được commit trên nhánh `fix/lint_anh_duc` với commit `a6755f3` (`fix: resolve frontend lint errors`).
- Các thay đổi này mới xử lý lint trên phần nền TV-B; cần chạy lại lint sau khi tích hợp các cập nhật mới nhất của TV-C và TV-D.

#### Việc còn lại

- Đồng bộ và kiểm tra các PR hiện tại của TV-C và TV-D sau khi họ cập nhật.
- Tích hợp trên nhánh kiểm thử rồi chạy lại luồng teacher tạo đề → student làm bài, nộp và xem kết quả/lịch sử.
- Xác nhận lint/build trên toàn bộ mã nguồn đã tích hợp trước khi đưa kết quả cuối vào `main`.

## Cập nhật tiến trình ngày 09/11/2026

### Phần DANQ-07 (TV-A): ngân hàng câu hỏi

Lịch sử commit tính năng của DANQ-07 trên nhánh `feature/questions-api`:

| Commit | Nội dung |
|---|---|
| `c937a9e` | Tạo schema câu hỏi và seed 30 câu hỏi thuộc ba môn, kèm lệnh chạy seed. |
| `93857fc` | Hoàn thiện API CRUD, giao diện danh sách và form câu hỏi; thêm lọc môn học, phân trang và tích hợp route. |
| `f76ff4e` | Gắn `protect` và `authorize('teacher')` cho toàn bộ route `/api/questions`. |

- API ngân hàng câu hỏi hỗ trợ lọc, phân trang, xem chi tiết, thêm, sửa và xóa; kiểm tra dữ liệu ở phía server.
- Giao diện giảng viên có danh sách, lọc môn, phân trang, form thêm/sửa và xác nhận trước khi xóa.
- Route ngân hàng câu hỏi yêu cầu đăng nhập bằng tài khoản teacher. Sinh viên không thể gọi API này để nhận `correctIndex`; khi tích hợp luồng đề thi/bài thi, API dành cho sinh viên phải trả câu hỏi đã lọc, không chứa đáp án đúng.
- Tiến độ kiểm tra trước đó được ghi trong `QUESTION_BANK_PROGRESS.md`. Cần kiểm tra lại luồng tích hợp trên môi trường chung.

### Việc còn lại khi tích hợp

- Kiểm tra response của API đề thi/bài làm để bảo đảm không lộ `correctIndex` cho sinh viên.
- Kiểm tra hành vi xóa câu hỏi đang được đề thi sử dụng. Guard hiện tại chỉ kiểm tra khi model `Exam` đã được nạp; repository hiện chưa có model/route đề thi.
- Chạy lại kiểm thử CRUD và phân quyền sau khi tích hợp các phần của nhóm.

### Trạng thái Git

- Ba commit tính năng ở trên đã có trên `feature/questions-api`, nhánh đang theo dõi `origin/feature/questions-api`.
- `feature/questions-api` chưa được merge vào `main` tại thời điểm cập nhật; giữ quy trình review/PR của nhóm trước khi tích hợp.
- Các commit ghi nhận phiên làm việc tự động không được tính là commit chức năng trong báo cáo này.

## Cập nhật tiến trình ngày 08/11/2026

### Phần LÊ ANH ĐỨC: tài khoản, đăng nhập và khung dự án

- Đã đồng bộ nhánh `main` tới commit `8d9e506`; PR #6 (ngân hàng câu hỏi) và PR #7 (cải thiện chẩn đoán kết nối MongoDB) đã được merge.
- Đã hoàn thiện `UserManagePage`: tải danh sách người dùng, hiển thị trạng thái tải/lỗi/rỗng, xác nhận trước khi xóa và ngăn tài khoản hiện tại tự xóa.
- Đã cài Tailwind CSS `4.3.5` cho Vite bằng `@tailwindcss/vite`; người thực hiện đã xác nhận utility styles hoạt động trên trang hồ sơ.
- Đã kiểm tra thủ công trang quản lý người dùng trên giao diện và xác nhận hoạt động thành công.

### Việc LÊ ANH ĐỨC còn lại

- Giới hạn route `/exams` cho vai trò `student`.
- Kiểm tra giao diện trên màn hình điện thoại, gồm Navbar và trang quản lý người dùng.
- Tiếp tục tích hợp với API đề thi và bài làm khi NGUYỄN QUÝ NHÂN, ĐẶNG MINH QUANG hoàn thành.

### Trạng thái Git

- Các thay đổi trang quản lý người dùng và cấu hình Tailwind đang ở nhánh `feature/user-management`, chưa commit hoặc push tại thời điểm cập nhật README này.
- Mỗi thành viên tiếp tục làm trên nhánh riêng; dữ liệu trong database MongoDB riêng của từng thành viên không tự đồng bộ.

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

#### Trạng thái Git tại thời điểm báo cáo

Mã nguồn trước báo cáo này đã được push lên nhánh `main` trong commit `cc1d042` (`feat: implement account authentication and profile`).

## 1. Công nghệ và yêu cầu máy

- React, Vite và React Router ở `client/`.
- Express, Mongoose, MongoDB Atlas và JWT ở `server/`.
- Server dùng CommonJS (`require`); client dùng ES modules (`import`). Không trộn cú pháp giữa hai phần.
- Git.
- Node.js **20.19 trở lên** hoặc **22.12 trở lên**. Đây là mức phiên bản yêu cầu trong lockfile hiện tại của Vite.
- Tài khoản Postman hoặc REST client khác để kiểm tra API (tùy chọn).

Kiểm tra Node và Git trước khi bắt đầu:

```powershell
node -v
npm -v
git --version
```

Nếu Node thấp hơn mức trên, hãy cài bản Node.js LTS mới rồi mở terminal mới.

## 2. Clone dự án

Mở PowerShell tại thư mục bạn muốn lưu dự án:

```powershell
git clone https://github.com/anhduc555/btl_quiz.git
cd btl_quiz
git status
```

Nếu GitHub báo không có quyền truy cập, nhờ trưởng nhóm kiểm tra quyền collaborator và đăng nhập GitHub đúng tài khoản. Không dùng token GitHub làm mật khẩu MongoDB.

## 3. Tạo file môi trường riêng

Từ thư mục gốc `btl_quiz`, sao chép file mẫu:

```powershell
Copy-Item .\server\.env.example .\server\.env
Copy-Item .\client\.env.example .\client\.env
```

Mở `server/.env` bằng VS Code và điền các giá trị trên máy bạn:

```dotenv
PORT=5000
MONGO_URI=<URI Atlas của bạn với database phát triển riêng>
JWT_SECRET=<chuỗi bí mật ngẫu nhiên riêng của bạn>
CLIENT_URL=http://localhost:5173
```

`server/.env.example` hiện chưa có dòng `CLIENT_URL`; hãy thêm dòng đó vào `server/.env`. Server mặc định cũng dùng `http://localhost:5173`, nhưng khai báo rõ giúp phát hiện cấu hình lệch cổng dễ hơn.

Tạo JWT secret cục bộ bằng lệnh sau, rồi chép kết quả vào `JWT_SECRET` trong `server/.env`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Trong `client/.env`, giữ URL API phát triển:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Không chép nguyên các giá trị mẫu `<...>` vào `.env`. Không gửi `.env` qua GitHub, chat nhóm hoặc ảnh chụp màn hình. `.gitignore` đã bỏ qua `.env`, `node_modules` và thư mục build; file `.env.example` không được chứa thông tin đăng nhập thật.

## 4. Chuẩn bị MongoDB Atlas

Mỗi thành viên dùng database phát triển riêng, ví dụ `quiz_dev_anh`, để seed và dữ liệu của người này không ảnh hưởng người khác.

1. Trong Atlas, chọn đúng project và cluster của nhóm.
2. Vào **Security → Database & Network Access → IP Access List** và thêm IP hiện tại của máy đang chạy backend. Mỗi thành viên cần thêm IP mạng của mình. Tránh mở `0.0.0.0/0` nếu không cần.
3. Trong **Database Users**, dùng một **database user** có quyền đọc/ghi database phát triển tương ứng. Tài khoản đăng nhập website Atlas không phải database user. Không dùng user có quyền `atlasAdmin` cho ứng dụng.
4. Vào **Connect → Drivers**, lấy URI cho đúng cluster. Thay username/password mẫu bằng thông tin database user. Đặt tên database riêng sau hostname, ví dụ `quiz_dev_anh`.
5. Nếu mật khẩu có ký tự `$ : / ? # [ ] @` hoặc dấu cách, hãy percent-encode ký tự đó trong URI hoặc đặt lại mật khẩu phù hợp cho URI. Không gửi URI/mật khẩu thật lên GitHub.

Tài liệu Atlas chính thức:

- [Quản lý IP Access List](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- [Tạo và cấu hình Database Users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/)
- [Xử lý lỗi kết nối Atlas](https://www.mongodb.com/docs/atlas/troubleshoot-connection/)
- [Ký tự cần mã hóa trong MongoDB connection string](https://www.mongodb.com/docs/manual/reference/connection-string-options/)

**Phân biệt lỗi:** `bad auth : authentication failed` là username/password/database user/URI không khớp. Lỗi IP whitelist yêu cầu thêm IP vào Access List. Cấp role database không sửa được sai mật khẩu; xác thực thành công nhưng thiếu quyền thường mới là lỗi authorization.

## 5. Cài dependency

Mở terminal thứ nhất tại thư mục dự án:

```powershell
cd server
npm ci
```

Mở terminal thứ hai tại thư mục dự án:

```powershell
cd client
npm ci
```

Chạy `npm ci` đúng trong từng thư mục vì mỗi phần có `package-lock.json` riêng. Không chạy lệnh cài ở thư mục gốc và không xóa lockfile để chữa lỗi cài đặt.

## 6. Chạy ứng dụng

### Terminal 1: backend

```powershell
cd server
npm run dev
```

Khi khởi động thành công, terminal phải in cả hai dòng:

```text
Đã kết nối MongoDB
Server đang chạy
```

Mở `http://localhost:5000/api/health`; kết quả mong đợi:

```json
{"status":"ok"}
```

Lưu ý: `/api/health` chỉ kiểm tra Express đang phản hồi; hãy xem log `Đã kết nối MongoDB` để xác nhận database.

### Terminal 2: frontend

```powershell
cd client
npm run dev
```

Mở đúng URL Vite in ra ở terminal, thường là `http://localhost:5173`. Nếu Vite tự chuyển sang cổng khác như `5174`, cập nhật `CLIENT_URL` trong `server/.env` thành đúng origin frontend rồi khởi động lại backend.

Giữ cả hai terminal đang chạy khi sử dụng ứng dụng. Nếu sửa `.env`, dừng và khởi động lại tiến trình tương ứng; Vite chỉ nạp `client/.env` lúc khởi động.

## 7. Luồng xác thực và API hiện có

Đăng ký công khai luôn tạo tài khoản `student`; không gửi `role: "teacher"` từ giao diện/API đăng ký. Tài khoản teacher kiểm thử phải được tạo qua seed hoặc quy trình dev do trưởng nhóm quản lý.

API hiện có:

| Method | Endpoint | Quyền | Kết quả chính |
|---|---|---|---|
| `POST` | `/api/auth/register` | Công khai | `201`, tài khoản mới; email trùng trả `409` |
| `POST` | `/api/auth/login` | Công khai | `200` và token; thông tin đăng nhập sai trả `401` |
| `GET` | `/api/users/me` | Đăng nhập | Thông tin người dùng hiện tại |
| `PUT` | `/api/users/me` | Đăng nhập | Chỉ cập nhật `name`; không nhận `role` |
| `PUT` | `/api/users/me/password` | Đăng nhập | Đổi mật khẩu; mật khẩu cũ sai trả `400` |
| `GET` | `/api/users` | Teacher | Danh sách người dùng; student nhận `403` |
| `DELETE` | `/api/users/:id` | Teacher | Xóa user; thành công trả `204` |

Các request cần đăng nhập gửi header:

```text
Authorization: Bearer <token>
```

Client nên gọi API qua `client/src/services/api.js`; service tự gắn token. Không tự lưu hoặc log token trong mã nguồn. Mọi response user dùng trường `id` (không phải `_id`) và không chứa `password`.

## 8. Quy trình Git để làm phần được giao

Không code trực tiếp lên `main`. Mỗi thành viên dùng một feature branch riêng:

```powershell
git switch main
git pull origin main
git switch -c feature/questions
```

Đổi tên branch theo phần của bạn, ví dụ `feature/questions`, `feature/exams` hoặc `feature/submissions`. Nếu branch đã tồn tại trên máy, dùng `git switch <tên-branch>` thay vì tạo lại.

Trong quá trình làm:

- Trước khi bắt đầu mỗi buổi, lấy thay đổi mới từ `main` theo hướng dẫn nhóm.
- Commit nhỏ, thường xuyên; dùng tiền tố như `feat:`, `fix:`, `docs:` hoặc `refactor:`.
- Chỉ thêm file thuộc phần mình; phối hợp trước khi sửa file dùng chung `server/server.js` và `client/src/App.jsx`.
- Mỗi người tự đăng ký route backend và frontend theo hợp đồng nhóm; không ghi đè toàn bộ file dùng chung để thêm route.
- Push feature branch và mở Pull Request để trưởng nhóm kiểm tra, tích hợp.
- Kiểm tra `git status` trước khi commit; tuyệt đối không stage `server/.env`, `client/.env`, `node_modules` hoặc token.

Ví dụ sau khi đã làm:

```powershell
git status
git add server/routes/questionRoutes.js server/controllers/questionController.js
git commit -m "feat: them API ngan hang cau hoi"
git push -u origin feature/questions
```

Điều chỉnh đường dẫn và tên branch theo đúng file/phần bạn làm.

## 9. Kiểm tra trước khi mở Pull Request

Trong `client/`, có thể chạy:

```powershell
npm run lint
npm run build
```

Sau đó kiểm tra thủ công cả hai terminal, trang đăng nhập, role student/teacher và API của phần mình. Backend hiện chưa có bộ test tự động cấu hình trong `package.json`; không dùng `npm test` để kiểm tra.

Trước khi gửi PR, xác nhận:

- Server kết nối đúng database phát triển riêng.
- Client gọi đúng `VITE_API_URL`; CORS khớp origin frontend.
- API dùng đúng method, status code, kiểm tra quyền và không trả password/đáp án bí mật.
- Không có `.env`, password, MongoDB URI thật, JWT secret hoặc token trong diff.
- README/API contract được cập nhật nếu phần của bạn thêm endpoint hoặc cách chạy mới.

## 10. Lỗi thường gặp

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| `bad auth : authentication failed` | Dùng Atlas web login thay database user; sai username/password/cluster; URI còn placeholder; password có ký tự chưa encode | Kiểm tra Database Users, lấy lại URI từ đúng cluster, cập nhật `.env`, restart backend |
| `IP address is not allowed` hoặc server không kết nối Atlas | IP mạng hiện tại chưa ở IP Access List hoặc IP đã đổi | Thêm current IP trong Atlas; mỗi thành viên thêm IP của mình |
| `Cannot find module` / `MODULE_NOT_FOUND` | Cài dependency sai thư mục hoặc thiếu file route | Chạy `npm ci` trong đúng `server/` hoặc `client/`; kiểm tra file route được commit/push |
| `EADDRINUSE` | Cổng `5000` hoặc `5173` đang được tiến trình khác dùng | Dừng terminal server/Vite cũ; nếu frontend đổi cổng, cập nhật `CLIENT_URL` |
| Trình duyệt báo CORS | Origin frontend khác `CLIENT_URL` | So URL ở thanh địa chỉ với `CLIENT_URL`; sửa `.env` server và restart backend |
| Register báo email đã dùng (`409`) | Email đã tồn tại trong database đó | Dùng email mới hoặc chọn đúng database cá nhân |
| Đăng nhập trả `401` | Email/mật khẩu sai hoặc token hết hạn | Xác nhận tài khoản nằm trong database đúng; đăng nhập lại. Sai mật khẩu không phải lỗi CORS |
| Trang trắng hoặc Vite báo lỗi import | File chưa lưu, thiếu export/import, sai tên file hoặc route | Xem terminal client và DevTools Console; sửa lỗi đầu tiên rồi tải lại trang |
| API trả `403` | Đã đăng nhập nhưng role không đủ | Kiểm tra role và middleware; register công khai mặc định chỉ tạo student |

Khi cần nhờ hỗ trợ, gửi chính xác thông báo lỗi từ terminal/Network nhưng che `MONGO_URI`, password, `JWT_SECRET`, token và dữ liệu cá nhân.
