# Web thi trắc nghiệm trực tuyến

## Báo cáo tiến trình ngày 23/11/2026

### Lê Anh Đức

#### Công việc đã hoàn thành theo ngày

- **23/11:** Tạo trang mở đầu và route `/`; PR #24, commit `f8ef87d`.
- **22/11:** Cấu hình Vercel cho các route SPA; PR #23, commit `f045009`.
- **20/11:** Đồng bộ Login, Register và Profile với UI chung; commit `6e698f1`.
- **12/11:** Cố định cổng Vite; commit `e8da42e`.
- **11/11:** Sửa lỗi lint frontend; commit `a6755f3`. Cập nhật README cũ ở nhánh riêng; commit `57b942a` (nội dung được thay bằng báo cáo này).
- **08/11:** Hoàn thiện quản lý người dùng và chẩn đoán MongoDB; commits `348dd2f`, `8d9e506`.
- **07/11:** Hoàn thiện xác thực, hồ sơ, JWT; cập nhật README và hướng dẫn clone; commits `cc1d042`, `5d1d75c`, `782b2b2`.
- **06/11:** Tạo README, `.gitignore`, dựng khung client/server và dọn file; commits `a35ecac`, `c6b5b7b`, `3e2c708`.

#### Kết quả

- Frontend và backend đã deploy lên Vercel; đã kiểm tra các luồng teacher và student.
- Đã nạp 180 câu hỏi mẫu vào database demo `quiz_deploy`.
- `npm run lint` và `npm run build` của client đều đạt.
- PR #23 và #24 đã merge vào `main` (commit của `main` tại thời điểm báo cáo: `4a6a3ab`).

## Các cập nhật trước đây

> Các ghi chú bên dưới được giữ lại từ những lần báo cáo trước và phản ánh trạng thái tại ngày ghi trên từng mục; chúng không mô tả trạng thái hiện tại của dự án.

## Cập nhật tiến trình 11/11/2026

## Phần việc Đặng Minh Quang:
- Đã fix conflict ở client/src/app/jsx
- Khắc phục race giữa tự lưu và nộp bài 
- Sửa 3 lỗi lint ở Examtakingpage.jsx

## Cập nhật tiến trình 10/11/2026

## Phần việc Đặng Minh Quang: submissions
- Đã thêm phần submissions, controller và routes
- Đã viết phần trang làm bài(Đồng hồ đếm ngược, tự lưu nháp), trang kết quả, trang tính, lịch sử xem và xóa bài.
- Chạy thử được trên máy bằng file test"seedexamtemp.js"
## Còn lại:
- Xử lí conflict ở client/src/app.jsx

Hướng dẫn này giúp thành viên clone dự án, cấu hình môi trường riêng, chạy frontend/backend và tiếp tục làm phần được phân công. Hãy làm theo thứ tự; đặc biệt, mỗi người phải tự tạo `.env` trên máy mình và không commit các giá trị bí mật.

## Báo cáo tiến trình ngày 09/11/2026

### Nguyễn Hải Đăng (TV-A)

#### Công việc đã hoàn thành

- `f76ff4e`: Gắn `protect` và `authorize('teacher')` cho toàn bộ route `/api/questions`.
- `165ec3a`: Cập nhật báo cáo tiến trình TV-A trong README.

#### Kết quả kiểm tra

- Mã nguồn route áp dụng middleware cho cả GET, POST, PUT và DELETE. Trong repo chưa có test tự động ghi nhận kiểm tra phân quyền sau thay đổi này.

#### Việc còn lại

- Khi tích hợp API đề thi/bài thi, bảo đảm response cho sinh viên đã loại `correctIndex`.
- Kiểm tra hành vi xóa câu hỏi đang có trong đề. Guard hiện phụ thuộc model `Exam` đã được nạp; repo hiện chưa có model/route đề thi.
- Chạy lại kiểm thử CRUD, phân quyền và luồng tích hợp trên môi trường chung.

#### Trạng thái Git tại thời điểm báo cáo

- Các commit trên đã có trên `feature/questions-api`, nhánh đang theo dõi `origin/feature/questions-api`; nhánh chưa được merge vào `main`.
- README đang có chỉnh sửa cục bộ cho báo cáo theo ngày; phần chỉnh sửa này chưa được commit.

## Báo cáo tiến trình ngày 08/11/2026

### Lê Anh Đức: tài khoản, đăng nhập và khung dự án

- Đã đồng bộ nhánh `main` tới commit `8d9e506`; PR #6 (ngân hàng câu hỏi) và PR #7 (cải thiện chẩn đoán kết nối MongoDB) đã được merge.
- Đã hoàn thiện `UserManagePage`: tải danh sách người dùng, hiển thị trạng thái tải/lỗi/rỗng, xác nhận trước khi xóa và ngăn tài khoản hiện tại tự xóa.
- Đã cài Tailwind CSS `4.3.5` cho Vite bằng `@tailwindcss/vite`; người thực hiện đã xác nhận utility styles hoạt động trên trang hồ sơ.
- Đã kiểm tra thủ công trang quản lý người dùng trên giao diện và xác nhận hoạt động thành công.

#### Việc Lê Anh Đức còn lại

- Giới hạn route `/exams` cho vai trò `student`.
- Kiểm tra giao diện trên màn hình điện thoại, gồm Navbar và trang quản lý người dùng.
- Tiếp tục tích hợp với API đề thi và bài làm khi NGUYỄN QUÝ NHÂN, ĐẶNG MINH QUANG hoàn thành.

#### Trạng thái Git

- Các thay đổi trang quản lý người dùng và cấu hình Tailwind đang ở nhánh `feature/user-management`, chưa commit hoặc push tại thời điểm cập nhật README này.
- Mỗi thành viên tiếp tục làm trên nhánh riêng; dữ liệu trong database MongoDB riêng của từng thành viên không tự đồng bộ.

### Nguyễn Hải Đăng (TV-A)

#### Công việc đã hoàn thành

- `c937a9e`: Hoàn thiện schema và seed 30 câu hỏi thuộc ba môn; thêm script seed.
- `93857fc`: Hoàn thiện API CRUD câu hỏi, lọc môn, phân trang và giao diện danh sách/form cho giảng viên.

#### Kết quả kiểm tra

- Theo ghi nhận trong `QUESTION_BANK_PROGRESS.md`, seed đã tạo 30 câu và chạy lặp không tăng số lượng; API được kiểm tra bằng test cô lập và Postman.
- Build và lint riêng các file client của tính năng đã được kiểm tra; giao diện danh sách/form được xem ở chiều rộng 375px.

#### Việc còn lại

- Gắn xác thực và phân quyền cho các route câu hỏi.
- Kiểm tra luồng tích hợp với đề thi; xác nhận xóa câu hỏi đang được sử dụng bị chặn đúng cách.

#### Trạng thái Git tại thời điểm báo cáo

- Các thay đổi schema/seed và API/giao diện được ghi trong `c937a9e` và `93857fc` trên nhánh `feature/questions-api`.


## Báo cáo tiến trình ngày 07/11/2026

### Lê Anh Đức: tài khoản, đăng nhập và khung dự án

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

### Nguyễn Hải Đăng (TV-A)

#### Công việc đã hoàn thành

- `868ae1a`: Git ghi nhận baseline dự án gồm 37 file nền tảng như cấu hình React/Vite và Express, xác thực, hồ sơ và README.
- `c6653e2`: Bắt đầu ngân hàng câu hỏi, thêm model `Question`, 30 câu hỏi seed và lệnh `npm run seed`.

#### Kết quả kiểm tra

- Lịch sử commit xác nhận các file model và seed đã được thêm. Không thấy kết quả chạy seed hoặc kiểm thử được ghi riêng cho ngày này.

#### Việc còn lại

- Hoàn thiện và kiểm tra API CRUD, giao diện ngân hàng câu hỏi, phân quyền và tích hợp với đề thi.

#### Trạng thái Git tại thời điểm báo cáo

- Có baseline `868ae1a` và checkpoint có thay đổi code `c6653e2`.
- Các checkpoint `038d6c0` và `ef11eff` ghi nhận thay đổi rồi khôi phục `client/package.json` cùng lockfile; đây là thay đổi trung gian.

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
