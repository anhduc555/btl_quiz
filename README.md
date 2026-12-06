# Quiz App — Hệ thống thi trắc nghiệm trực tuyến

Ứng dụng web hỗ trợ giảng viên quản lý ngân hàng câu hỏi, tạo đề thi và theo dõi bài làm; sinh viên làm bài trực tuyến, lưu tiến độ và xem kết quả.

**Bản dùng thử:** [https://btl-quiz-koxp.vercel.app/](https://btl-quiz-koxp.vercel.app/)

## Chức năng

### Sinh viên

- Đăng ký, đăng nhập và cập nhật hồ sơ.
- Xem các đề đã xuất bản và bắt đầu làm bài.
- Tự lưu câu trả lời, khôi phục bài đang làm và nộp bài.
- Xem điểm, kết quả và lịch sử làm bài.

### Giảng viên

- Quản lý ngân hàng câu hỏi trắc nghiệm; lọc, tìm kiếm và phân trang.
- Tạo, chỉnh sửa, xuất bản, xem và xóa đề thi.
- Xem thống kê các bài đã nộp theo từng đề.
- Quản lý tài khoản người dùng.

> API kiểm tra quyền ở backend. Đăng ký công khai tạo tài khoản sinh viên; quyền giảng viên được cấp qua tài khoản quản trị/dữ liệu phát triển.

## Công nghệ và cấu trúc

- **Client:** React, Vite, React Router, Tailwind CSS, Zustand, Axios.
- **Server:** Node.js, Express, Mongoose, MongoDB Atlas, JWT và bcrypt.
- **Triển khai:** Frontend trên Vercel; URL API được cấu hình bằng biến môi trường.

```text
client/   Giao diện, route và API client
server/   REST API, xác thực, nghiệp vụ và kết nối MongoDB
```

## Chạy dự án trên máy

### Yêu cầu

- Node.js 20.19+ hoặc 22.12+.
- npm và Git.
- MongoDB Atlas hoặc MongoDB tương thích; cần cấu hình IP và database user có quyền đọc/ghi.

### 1. Clone và cài dependencies

```powershell
git clone https://github.com/anhduc555/btl_quiz.git
cd btl_quiz

cd server
npm ci
cd ..\client
npm ci
cd ..
```

### 2. Tạo biến môi trường

Tại thư mục gốc:

```powershell
Copy-Item .\server\.env.example .\server\.env
Copy-Item .\client\.env.example .\client\.env
```

Điền `server/.env` bằng cấu hình riêng của bạn:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<database-user>:<password>@<cluster>/<database>
JWT_SECRET=<chuỗi bí mật ngẫu nhiên>
CLIENT_URL=http://localhost:5173
```

`CLIENT_URL` là origin của frontend và cần được thêm vào `server/.env`. Trong `client/.env`, dùng:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Không commit hoặc chia sẻ `.env`, MongoDB URI, mật khẩu, JWT secret hay token. Mỗi thành viên nên dùng database phát triển riêng.

### 3. Khởi động server và client

Mở hai terminal tại thư mục gốc dự án.

**Terminal 1 — backend:**

```powershell
cd server
npm run dev
```

Server kết nối database rồi chạy ở `http://localhost:5000`. Kiểm tra `http://localhost:5000/api/health`; kết quả mong đợi là `{"status":"ok"}`. Xem log khởi động để xác nhận MongoDB đã kết nối.

**Terminal 2 — frontend:**

```powershell
cd client
npm run dev
```

Mở URL Vite hiển thị trong terminal, thường là `http://localhost:5173`.

### Seed câu hỏi mẫu (tùy chọn)

Chỉ chạy trên database phát triển đã chọn trong `server/.env`:

```powershell
cd server
npm run seed
```

Lệnh này ghi dữ liệu câu hỏi mẫu vào database. Không chạy trên database production nếu chưa sao lưu và xác nhận dữ liệu đích.

## Kiểm tra trước khi tạo Pull Request

Trong `client/`:

```powershell
npm run lint
npm run build
```

Trong `server/`:

```powershell
npm test
npm audit
```

Backend có 21 kiểm thử tự động dùng model giả lập, bao gồm quyền xem bài nộp, trạng thái bài bị ẩn khỏi lịch sử, response không làm lộ đáp án đúng, quyền với đề cũ thiếu chủ sở hữu và API thống kê (ID sai, đề không tồn tại, quyền sở hữu, không có bài nộp và phép tổng hợp). Bộ test không kết nối MongoDB thật.

## Triển khai

- **Demo:** [btl-quiz-koxp.vercel.app](https://btl-quiz-koxp.vercel.app/)
- Frontend dùng `client/` làm Root Directory trên Vercel, Build Command `npm run build`, Output Directory `dist`. `client/vercel.json` cấu hình rewrite cho các route SPA.
- Cấu hình `VITE_API_URL` trên project frontend thành URL API production có hậu tố `/api`.
- Backend cần các biến `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`; `CLIENT_URL` phải khớp origin frontend production.
- Không đưa giá trị bí mật hoặc tài khoản thử nghiệm vào README. Sau khi thay biến môi trường, redeploy project tương ứng.

## Trạng thái hiện tại

Bản cập nhật trên nhánh `fixed/final-polish-quiz` ngày **06/12/2026** đã qua `npm run lint`, `npm run build`, 21 kiểm thử backend, kiểm tra cú pháp JavaScript và `npm audit` ở cả client/server (0 lỗ hổng được báo cáo). Bộ test backend dùng model giả lập, không thay thế kiểm thử với MongoDB thật. Smoke test triển khai trước đó ghi nhận frontend và API health trả `200 OK`, còn endpoint cần đăng nhập trả `401` khi gọi thiếu token; các thay đổi trên nhánh này chưa được triển khai lên production.

### Lưu ý kiểm thử còn lại

- Chạy lại các luồng teacher/student với tài khoản và database test sau khi tích hợp: tạo/xuất bản đề, bắt đầu/lưu/khôi phục/nộp bài, xem kết quả, thống kê và lọc trạng thái sau khi ẩn bài khỏi lịch sử.
- Xác nhận thay đổi quyền sở hữu với các bản ghi đề cũ trên database test; đề thiếu `createdBy` hiện bị từ chối với teacher để tránh cấp quyền ngoài ý muốn.
- Ngưỡng đạt thống kê hiện mặc định là **5/10**; điều chỉnh nếu rubric của môn học quy định khác.

## Phân công thành viên

| Thành viên | Phạm vi phụ trách | Tình trạng tính năng chính |
|---|---|---|
| **Lê Anh Đức** | Khung dự án; xác thực, hồ sơ và quản lý người dùng; tích hợp UI dùng chung, trang mở đầu, cấu hình route SPA và triển khai. | Phần nền đã tích hợp; cập nhật hardening và kiểm thử được ghi bên dưới. |
| **Nguyễn Hải Đăng** | Model/seed câu hỏi; API CRUD, kiểm tra quyền, lọc và phân trang; giao diện ngân hàng câu hỏi; tìm/lọc đề, trạng thái bài làm và thống kê kết quả. | Đã tích hợp; xem các commit ngày 05–06/12 bên dưới. |
| **Nguyễn Quý Nhân** | Model và API đề thi; kiểm tra dữ liệu, tạo/sửa/xuất bản/xóa đề; trang danh sách, chi tiết và form chọn câu hỏi. | Đã tích hợp. |
| **Đặng Minh Quang** | API và model bài làm; bắt đầu, lưu/khôi phục, hạn giờ, nộp và chấm điểm; giao diện làm bài, kết quả và lịch sử. | Đã tích hợp. |

> Các tài khoản tác giả trong lịch sử Git được quy về thành viên như sau: `Danq-07` là Nguyễn Hải Đăng; `quyynhann1` là Nguyễn Quý Nhân; `anhduc555` dùng cùng email Git với Lê Anh Đức. Các bảng dưới ghi toàn bộ lịch sử trên `main` tại `9d4eca3`: 63 commit nội dung và 29 commit merge/đồng bộ.

### Lê Anh Đức

| Ngày | Commit | Nhiệm vụ và thay đổi |
|---|---|---|
| 06/11 | [`a35ecac`](https://github.com/anhduc555/btl_quiz/commit/a35ecac) | Khởi tạo README và `.gitignore` cho repository. |
| 06/11 | [`c6b5b7b`](https://github.com/anhduc555/btl_quiz/commit/c6b5b7b) | Dựng cấu trúc client React/Vite, server Express, cấu hình môi trường và các trang khung. |
| 06/11 | [`3e2c708`](https://github.com/anhduc555/btl_quiz/commit/3e2c708) | Gỡ các asset mẫu mặc định của Vite/React không dùng trong sản phẩm. |
| 07/11 | [`cc1d042`](https://github.com/anhduc555/btl_quiz/commit/cc1d042) | Xây dựng đăng ký, đăng nhập, hồ sơ, JWT, middleware xác thực/phân quyền và API tài khoản. |
| 07/11 | [`5d1d75c`](https://github.com/anhduc555/btl_quiz/commit/5d1d75c) | Ghi tiến độ xác thực và hồ sơ vào README. |
| 07/11 | [`782b2b2`](https://github.com/anhduc555/btl_quiz/commit/782b2b2) | Bổ sung hướng dẫn clone, cài đặt và tiếp tục phát triển dự án. |
| 08/11 | [`8d9e506`](https://github.com/anhduc555/btl_quiz/commit/8d9e506) | Cải thiện chẩn đoán lỗi MongoDB; củng cố xác thực, model User và cấu hình server. |
| 08/11 | [`348dd2f`](https://github.com/anhduc555/btl_quiz/commit/348dd2f) | Hoàn thiện trang quản lý người dùng, bổ sung Tailwind và cập nhật README. |
| 11/11 | [`a6755f3`](https://github.com/anhduc555/btl_quiz/commit/a6755f3) | Sửa các lỗi lint frontend. |
| 12/11 | [`e8da42e`](https://github.com/anhduc555/btl_quiz/commit/e8da42e) | Cố định cổng Vite để khớp cấu hình CORS khi phát triển. |
| 20/11 | [`6e698f1`](https://github.com/anhduc555/btl_quiz/commit/6e698f1) | Đồng bộ Login, Register và Profile với UI dùng chung. |
| 22/11 | [`f045009`](https://github.com/anhduc555/btl_quiz/commit/f045009) | Thêm rewrite Vercel để tải trực tiếp các route SPA. |
| 23/11 | [`f8ef87d`](https://github.com/anhduc555/btl_quiz/commit/f8ef87d) | Tạo trang mở đầu công khai và route trang chủ. |
| 23/11 | [`fe657b8`](https://github.com/anhduc555/btl_quiz/commit/fe657b8) | Cập nhật báo cáo tiến độ cá nhân trong README. |
| 23/11 | [`d38caae`](https://github.com/anhduc555/btl_quiz/commit/d38caae) | Chỉnh logo và kích thước thành phần trên Navbar. |

### Nguyễn Hải Đăng (A)

| Ngày | Commit | Nhiệm vụ và thay đổi |
|---|---|---|
| 08/11 | [`c937a9e`](https://github.com/anhduc555/btl_quiz/commit/c937a9e) | Tạo schema câu hỏi và seed dữ liệu ban đầu. |
| 08/11 | [`93857fc`](https://github.com/anhduc555/btl_quiz/commit/93857fc) | Hoàn thiện ngân hàng câu hỏi: API và giao diện quản lý câu hỏi. |
| 09/11 | [`f76ff4e`](https://github.com/anhduc555/btl_quiz/commit/f76ff4e) | Bổ sung bảo vệ route câu hỏi bằng xác thực/điều kiện quyền. |
| 09/11 | [`165ec3a`](https://github.com/anhduc555/btl_quiz/commit/165ec3a) | Ghi phần tiến độ thành viên A vào README. |
| 09/11 | [`a506ca0`](https://github.com/anhduc555/btl_quiz/commit/a506ca0) | Cập nhật chi tiết tiến độ công việc ngày 09/11. |
| 16/11 | [`6dcd8a8`](https://github.com/anhduc555/btl_quiz/commit/6dcd8a8) | Bổ sung các component giao diện dùng chung. |
| 16/11 | [`f6712ee`](https://github.com/anhduc555/btl_quiz/commit/f6712ee) | Thêm trạng thái UI dùng chung dạng inline và block. |
| 16/11 | [`164997e`](https://github.com/anhduc555/btl_quiz/commit/164997e) | Tạo bố cục trang và điều hướng dùng chung. |
| 16/11 | [`9bd4f42`](https://github.com/anhduc555/btl_quiz/commit/9bd4f42) | Hoàn thiện nền tảng thiết kế dùng chung cho frontend. |
| 17/11 | [`75d2a34`](https://github.com/anhduc555/btl_quiz/commit/75d2a34) | Sửa và đồng bộ các component UI nền tảng. |
| 05/12 | [`810d9d7`](https://github.com/anhduc555/btl_quiz/commit/810d9d7) | Thêm hiện/ẩn mật khẩu ở đăng nhập và đăng ký. |
| 05/12 | [`dfbe936`](https://github.com/anhduc555/btl_quiz/commit/dfbe936) | Thêm tìm đề theo tên và lọc theo môn học. |
| 05/12 | [`6d9110e`](https://github.com/anhduc555/btl_quiz/commit/6d9110e) | Thêm lọc đề theo trạng thái làm bài. |
| 05/12 | [`973ad88`](https://github.com/anhduc555/btl_quiz/commit/973ad88) | Thêm API thống kê kết quả theo đề và giới hạn theo quyền sở hữu. |
| 05/12 | [`97df03e`](https://github.com/anhduc555/btl_quiz/commit/97df03e) | Hiển thị số lượt nộp, điểm trung bình, cao nhất/thấp nhất và số lượt đạt. |
| 06/12 | [`f30557d`](https://github.com/anhduc555/btl_quiz/commit/f30557d) | Giữ đúng trạng thái đã nộp khi sinh viên ẩn bài khỏi lịch sử. |
| 06/12 | [`f149cc9`](https://github.com/anhduc555/btl_quiz/commit/f149cc9) | Đồng bộ route thống kê với route trạng thái bài làm sau khi cập nhật `main`. |

### Nguyễn Quý Nhân (C)

| Ngày | Commit | Nhiệm vụ và thay đổi |
|---|---|---|
| 08/11 | [`e2cab2b`](https://github.com/anhduc555/btl_quiz/commit/e2cab2b) | Xây dựng backend CRUD đề thi. |
| 09/11 | [`095c88f`](https://github.com/anhduc555/btl_quiz/commit/095c88f) | Tạo giao diện danh sách, form tạo và trang chi tiết đề thi. |
| 09/11 | [`a6aecc2`](https://github.com/anhduc555/btl_quiz/commit/a6aecc2) | Tích hợp module tạo đề và ngân hàng câu hỏi; bổ sung service, route và trang quản lý câu hỏi. |
| 09/11 | [`5251d24`](https://github.com/anhduc555/btl_quiz/commit/5251d24) | Bổ sung mục Navbar để truy cập module đề thi/ngân hàng câu hỏi. |
| 09/11 | [`aafec88`](https://github.com/anhduc555/btl_quiz/commit/aafec88) | Điều chỉnh form đề thi khớp response của Question API. |
| 09/11 | [`6e9d8f0`](https://github.com/anhduc555/btl_quiz/commit/6e9d8f0) | Hoàn thiện CRUD đề thi và validation dữ liệu. |
| 09/11 | [`bd9c5ca`](https://github.com/anhduc555/btl_quiz/commit/bd9c5ca) | Đồng bộ ExamList với định dạng response của backend. |
| 09/11 | [`892385d`](https://github.com/anhduc555/btl_quiz/commit/892385d) | Bổ sung middleware/model câu hỏi và sửa lỗi hiển thị danh sách đề. |
| 10/11 | [`33bd876`](https://github.com/anhduc555/btl_quiz/commit/33bd876) | Bổ sung số câu hỏi và nút xuất bản ở ExamList. |
| 10/11 | [`4e3f84e`](https://github.com/anhduc555/btl_quiz/commit/4e3f84e) | Hoàn thiện ExamForm: chọn câu hỏi và kiểm tra đầu vào. |
| 10/11 | [`a9d7393`](https://github.com/anhduc555/btl_quiz/commit/a9d7393) | Bổ sung xóa đề, hoàn tất các thao tác CRUD chính. |
| 11/11 | [`4f6e147`](https://github.com/anhduc555/btl_quiz/commit/4f6e147) | Hoàn thiện luồng sửa đề, dùng cấu hình API chung và sửa hiển thị đáp án đúng. |
| 11/11 | [`671f39a`](https://github.com/anhduc555/btl_quiz/commit/671f39a) | Đồng bộ middleware auth, sửa đề và chuẩn hóa hiển thị đáp án. |
| 11/11 | [`7945770`](https://github.com/anhduc555/btl_quiz/commit/7945770) | Sửa lỗi crash App và hoàn thiện chỉnh sửa đề/hiển thị đáp án. |
| 11/11 | [`3934f88`](https://github.com/anhduc555/btl_quiz/commit/3934f88) | Tăng validation API đề: trả lỗi 400 và xác minh ID câu hỏi thực tế. |
| 12/11 | [`03f5b95`](https://github.com/anhduc555/btl_quiz/commit/03f5b95) | Tăng số câu hỏi tải trong form tạo đề. |
| 12/11 | [`fb3bd5a`](https://github.com/anhduc555/btl_quiz/commit/fb3bd5a) | Sửa cảnh báo dependency của `useEffect` trong ExamList. |
| 14/11 | [`c87d782`](https://github.com/anhduc555/btl_quiz/commit/c87d782) | Dọn hàm tải đề thừa và hoàn thiện lint ExamList. |
| 16/11 | [`af2e94d`](https://github.com/anhduc555/btl_quiz/commit/af2e94d) | Xây dựng trang danh sách đề thi dành cho sinh viên. |
| 18/11 | [`76f7058`](https://github.com/anhduc555/btl_quiz/commit/76f7058) | Cập nhật giao diện StudentExamListPage (commit WIP). |
| 22/11 | [`b9fcfb7`](https://github.com/anhduc555/btl_quiz/commit/b9fcfb7) | Hoàn thiện giao diện và route trang danh sách đề sinh viên. |

### Đặng Minh Quang (D)

| Ngày | Commit | Nhiệm vụ và thay đổi |
|---|---|---|
| 08/11 | [`e5f72f9`](https://github.com/anhduc555/btl_quiz/commit/e5f72f9) | Tạo model, controller, route và API nộp/chấm bài ban đầu. |
| 10/11 | [`6b23815`](https://github.com/anhduc555/btl_quiz/commit/6b23815) | Bổ sung API bắt đầu bài, lưu nháp, nộp bài và chấm điểm. |
| 10/11 | [`55a1e32`](https://github.com/anhduc555/btl_quiz/commit/55a1e32) | Tạo giao diện làm bài, kết quả, lịch sử và store trạng thái student. |
| 10/11 | [`a9a8a02`](https://github.com/anhduc555/btl_quiz/commit/a9a8a02) | Cập nhật README ghi tiến độ phần submissions. |
| 14/11 | [`ca2d915`](https://github.com/anhduc555/btl_quiz/commit/ca2d915) | Thêm kiểm tra hạn giờ phía server, khôi phục bài và xóa mềm lịch sử. |
| 15/11 | [`dbda0b4`](https://github.com/anhduc555/btl_quiz/commit/dbda0b4) | Sửa API active để nhận biết bài tự nộp khi hết giờ và tránh tạo lượt làm trùng. |
| 17/11 | [`694337e`](https://github.com/anhduc555/btl_quiz/commit/694337e) | Commit tạm thêm file ZIP và seed test; các file tạm được gỡ ở commit sau. |
| 17/11 | [`432e42b`](https://github.com/anhduc555/btl_quiz/commit/432e42b) | Làm mới giao diện các trang teacher: đề thi, câu hỏi và người dùng. |
| 21/11 | [`b4e27c7`](https://github.com/anhduc555/btl_quiz/commit/b4e27c7) | Xóa ZIP tạm; dù tiêu đề ghi WIP UI teacher, commit này không chứa thay đổi giao diện. |
| 21/11 | [`baed573`](https://github.com/anhduc555/btl_quiz/commit/baed573) | Xóa script seed tạm sau khi không còn dùng. |

<details>
<summary>29 commit merge, tích hợp Pull Request và đồng bộ nhánh</summary>

Các merge PR được liệt kê riêng để không nhầm thao tác tích hợp với commit nội dung. Những merge đồng bộ có thay đổi xử lý conflict được ghi rõ.

| Ngày | Commit | Tác giả merge/đồng bộ | Kết quả tích hợp |
|---|---|---|---|
| 08/11 | [`867cb9c`](https://github.com/anhduc555/btl_quiz/commit/867cb9c) | Nguyễn Hải Đăng | Tích hợp PR #6 — khởi đầu feature ngân hàng câu hỏi. |
| 09/11 | [`21664ec`](https://github.com/anhduc555/btl_quiz/commit/21664ec) | Lê Anh Đức | Tích hợp PR #10 — Question API. |
| 09/11 | [`bc901f2`](https://github.com/anhduc555/btl_quiz/commit/bc901f2) | Lê Anh Đức | Tích hợp PR #12 — cập nhật Question API. |
| 09/11 | [`c8d8da4`](https://github.com/anhduc555/btl_quiz/commit/c8d8da4) | Nguyễn Quý Nhân | Gộp main vào nhánh đề thi và xử lý conflict. |
| 11/11 | [`dc3c621`](https://github.com/anhduc555/btl_quiz/commit/dc3c621) | Lê Anh Đức | Tích hợp PR #14 — sửa lint frontend. |
| 11/11 | [`57323e9`](https://github.com/anhduc555/btl_quiz/commit/57323e9) | Lê Anh Đức | Tích hợp PR #13 — Question API và phân quyền. |
| 11/11 | [`b88dee8`](https://github.com/anhduc555/btl_quiz/commit/b88dee8) | Nguyễn Quý Nhân | Đồng bộ main mới nhất vào nhánh đề thi. |
| 11/11 | [`f6700dc`](https://github.com/anhduc555/btl_quiz/commit/f6700dc) | Lê Anh Đức | Tích hợp PR #11 — chức năng đề thi. |
| 11/11 | [`1b37968`](https://github.com/anhduc555/btl_quiz/commit/1b37968) | Đặng Minh Quang | Chặn race giữa lưu nháp và nộp bài; sửa lint, đồng bộ main. |
| 12/11 | [`40c05a2`](https://github.com/anhduc555/btl_quiz/commit/40c05a2) | Đặng Minh Quang | Gộp main mới nhất vào nhánh submissions. |
| 12/11 | [`9ea80fe`](https://github.com/anhduc555/btl_quiz/commit/9ea80fe) | Lê Anh Đức | Tích hợp PR #9 — luồng nộp và chấm bài. |
| 14/11 | [`48e3090`](https://github.com/anhduc555/btl_quiz/commit/48e3090) | Nguyễn Quý Nhân | Gộp main vào nhánh kiểm tra/validation đề thi. |
| 14/11 | [`ccfcb11`](https://github.com/anhduc555/btl_quiz/commit/ccfcb11) | Nguyễn Quý Nhân | Tích hợp PR #16 — validation đề thi. |
| 14/11 | [`c7794fb`](https://github.com/anhduc555/btl_quiz/commit/c7794fb) | Nguyễn Quý Nhân | Xử lý conflict ở ExamList. |
| 18/11 | [`9ab42f9`](https://github.com/anhduc555/btl_quiz/commit/9ab42f9) | Lê Anh Đức | Tích hợp PR #17 — UI foundation dùng chung. |
| 18/11 | [`ff4142b`](https://github.com/anhduc555/btl_quiz/commit/ff4142b) | Đặng Minh Quang | Đồng bộ main vào nhánh chỉnh giao diện teacher. |
| 18/11 | [`8442c47`](https://github.com/anhduc555/btl_quiz/commit/8442c47) | Nguyễn Quý Nhân | Tích hợp luồng giao diện student gồm danh sách và điều hướng làm bài. |
| 19/11 | [`bdc7653`](https://github.com/anhduc555/btl_quiz/commit/bdc7653) | Nguyễn Quý Nhân | Tích hợp PR #20 — UI student. |
| 20/11 | [`3bed617`](https://github.com/anhduc555/btl_quiz/commit/3bed617) | Lê Anh Đức | Tích hợp PR #21 — đồng bộ trang tài khoản với UI chung. |
| 21/11 | [`acb66cc`](https://github.com/anhduc555/btl_quiz/commit/acb66cc) | Đặng Minh Quang | Đồng bộ main vào nhánh chỉnh giao diện teacher. |
| 21/11 | [`8152dab`](https://github.com/anhduc555/btl_quiz/commit/8152dab) | Lê Anh Đức | Tích hợp PR #19 — UI teacher. |
| 22/11 | [`b944f5f`](https://github.com/anhduc555/btl_quiz/commit/b944f5f) | Lê Anh Đức | Tích hợp PR #22 — hoàn thiện danh sách đề student. |
| 22/11 | [`f95c895`](https://github.com/anhduc555/btl_quiz/commit/f95c895) | Lê Anh Đức | Tích hợp PR #23 — rewrite route SPA trên Vercel. |
| 23/11 | [`4a6a3ab`](https://github.com/anhduc555/btl_quiz/commit/4a6a3ab) | Lê Anh Đức | Tích hợp PR #24 — trang mở đầu. |
| 23/11 | [`df02f98`](https://github.com/anhduc555/btl_quiz/commit/df02f98) | Lê Anh Đức | Tích hợp PR #25 — cập nhật báo cáo tiến độ. |
| 05/12 | [`0f9f999`](https://github.com/anhduc555/btl_quiz/commit/0f9f999) | Lê Anh Đức | Tích hợp PR #26 — hiện/ẩn mật khẩu và tìm/lọc đề. |
| 06/12 | [`34b3036`](https://github.com/anhduc555/btl_quiz/commit/34b3036) | Lê Anh Đức | Tích hợp PR #29 — lọc trạng thái, kể cả bài đã ẩn khỏi lịch sử. |
| 06/12 | [`9d4eca3`](https://github.com/anhduc555/btl_quiz/commit/9d4eca3) | Lê Anh Đức | Tích hợp PR #30 — thống kê kết quả theo đề. |

</details>

### Cập nhật hardening, tính năng và kiểm thử — 05–06/12/2026

Lê Anh Đức hoàn thiện hardening: lưu snapshot câu hỏi/đáp án cho lượt thi mới; khóa sửa đề/câu hỏi đã được sử dụng; chuẩn hóa kiểm tra ID và lỗi server; thêm tìm kiếm/phân trang câu hỏi trong form tạo đề; đồng bộ giao diện student và cập nhật dependencies. Nguyễn Hải Đăng bổ sung hiện/ẩn mật khẩu, tìm/lọc đề, lọc trạng thái làm bài và thống kê kết quả theo đề. Nhánh hoàn thiện cuối bổ sung kiểm tra quyền fail-closed với đề thiếu chủ sở hữu, test riêng cho quyền và thống kê, nhãn thống kê chính xác hơn và metadata tiếng Việt cho trang; hiện có 21 test backend và `npm audit` báo 0 lỗ hổng ở client/server.

Commit hoàn thiện nhánh [`fixed/final-polish-quiz`](https://github.com/anhduc555/btl_quiz/commit/5c45e09): từ chối truy cập đề cũ không ghi nhận chủ sở hữu, bổ sung kiểm thử quyền và thống kê, đổi nhãn số liệu thành “Bài đã nộp”, và hoàn thiện metadata tiếng Việt cho trang.

## Quy ước đóng góp

1. Cập nhật `main` rồi tạo nhánh riêng cho công việc; không phát triển trực tiếp trên `main`.
2. Commit nhỏ, đặt tên rõ nghĩa, ví dụ `feat: ...`, `fix: ...`, `docs: ...`.
3. Không commit `.env`, `node_modules`, dữ liệu bí mật hoặc file build.
4. Mở Pull Request, mô tả chức năng, cách kiểm tra và ảnh giao diện nếu có thay đổi UI.
5. Chạy lint/build và kiểm tra các luồng liên quan trước khi yêu cầu review.

## Bảo mật và dữ liệu

- Mật khẩu được băm ở backend; API dùng JWT và phân quyền theo vai trò.
- Không gửi `correctIndex` trong dữ liệu câu hỏi hoặc response kết quả dành cho sinh viên.
- Sinh viên chỉ xem bài làm của mình; giảng viên chỉ xem kết quả thuộc đề do mình tạo.
- Đề thi và câu hỏi đã có lượt làm được khóa chỉnh sửa/xóa để bảo toàn kết quả.
- Dùng database riêng cho phát triển/kiểm thử; không dùng tài khoản quản trị Atlas cho ứng dụng.
- Không ghi secret, token hoặc thông tin cá nhân vào log, README hay ảnh chụp màn hình.
