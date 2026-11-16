# UI Foundation

Tài liệu này mô tả tokens dùng chung và quy ước nền tảng giao diện cho Quiz Portal. UI dùng nền sáng, bề mặt trắng, chữ than và đỏ đô làm màu hành động chính. Tailwind CSS v4 được dùng qua `@tailwindcss/vite`; tokens được khai báo tại `src/index.css` bằng `@theme` và không đổi các màu mặc định như `blue`, `indigo` hay `gray`.

## Tokens

### Màu

| Token | Hex | Vai trò |
|---|---|---|
| `--color-page` | `#f0f0ef` | Nền trang |
| `--color-surface` | `#ffffff` | Thẻ, biểu mẫu, bề mặt nổi |
| `--color-ink` | `#202127` | Chữ chính; chữ trên nền đỏ đô/than dùng màu sáng |
| `--color-ink-muted` | `#575963` | Chữ phụ, chú thích |
| `--color-line` | `#76777d` | Viền cần nhìn rõ của input và thành phần tương tác |
| `--color-line-soft` | `#d5d5d2` | Đường phân cách trang trí |
| `--color-brand` | `#951e34` | Hành động chính, trạng thái được chọn |
| `--color-brand-hover` | `#7b182b` | Hover của hành động chính |
| `--color-brand-active` | `#641322` | Trạng thái nhấn của hành động chính |
| `--color-brand-soft` | `#f7e9ec` | Nền đáp án đang chọn |
| `--color-brand-disabled` | `#8b6970` | Màu nhấn dịu cho điều khiển disabled; disabled không truyền đạt trạng thái chỉ bằng màu |
| `--color-success` | `#1f6b45` | Chữ trạng thái thành công |
| `--color-success-soft` | `#e8f4ec` | Nền xanh nhạt: Đã xuất bản/Đã nộp |
| `--color-warning` | `#805500` | Chữ trạng thái cảnh báo |
| `--color-warning-soft` | `#fff3d6` | Nền vàng nhạt: Bản nháp/Đang làm |
| `--color-danger` | `#a32132` | Chữ lỗi/nguy hiểm |
| `--color-danger-soft` | `#fbeaec` | Nền lỗi |
| `--color-info` | `#175d8c` | Chữ thông tin |
| `--color-info-soft` | `#eaf3f9` | Nền thông tin |

### Chữ, bo góc, bóng và khoảng cách

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--font-sans` | `"Segoe UI", Roboto, Helvetica, Arial, sans-serif` | Điều hướng, biểu mẫu, nội dung chung; hỗ trợ fallback tiếng Việt hệ thống |
| `--font-serif` | `Georgia, "Times New Roman", serif` | Câu hỏi/nội dung đọc dài khi cần phân biệt |
| `--font-mono` | `Consolas, Menlo, monospace` | SQL và nội dung mã |
| `--text-ui-label` | `0.75rem / 1rem` | Nhãn nhỏ |
| `--text-ui-caption` | `0.875rem / 1.4` | Chú thích, nội dung phụ |
| `--text-ui-body` | `1rem / 1.5` | Nội dung mặc định và điều khiển form |
| `--text-ui-title-sm` | `1.125rem / 1.35` | Tiêu đề khối nhỏ |
| `--text-ui-title` | `1.5rem / 1.25` | Tiêu đề khối |
| `--text-ui-page-title` | `1.875rem / 1.2` | Tiêu đề trang |
| `--radius-sm` | `3px` | Viền nhấn nhỏ |
| `--radius-md` | `4px` | Thẻ, nút, ô nhập |
| `--radius-pill` | `9999px` | Badge trạng thái |
| `--shadow-card` | `0 1px 3px rgb(32 33 39 / 8%)` | Bóng nhẹ cho bề mặt |
| `--shadow-raised` | `0 8px 24px rgb(32 33 39 / 12%)` | Bề mặt nổi |
| `--spacing-page` | `1.5rem` | Padding trang tham khảo |
| `--spacing-section` | `2rem` | Khoảng cách giữa các vùng |

Cỡ chữ dùng theo ngữ cảnh, không ép cỡ mặc định toàn cục: 12px nhãn nhỏ, 14px phụ, 16px nội dung cơ bản, 18px tiêu đề nhỏ, 24px tiêu đề phần, 30px tiêu đề trang. Tiêu đề HTML không bị đặt cỡ chữ toàn cục để mỗi trang có thể chọn cấp độ phù hợp.

## Tương phản WCAG

Tỉ lệ được tính theo công thức WCAG 2.x từ độ chói tương đối sRGB. WCAG AA yêu cầu 4.5:1 cho chữ thường và 3:1 cho chữ lớn (từ 24px thường hoặc 18.66px đậm). Thành phần giao diện có ý nghĩa cần tương phản tối thiểu 3:1 với màu liền kề. Dùng chữ sáng trên nền `brand` hoặc `ink`.

| Cặp chữ/nút hoặc chữ/nền | Tỉ lệ | Kết quả |
|---|---:|---|
| `ink #202127` trên `page #f0f0ef` | 14.08:1 | Đạt AA |
| `ink #202127` trên `surface #ffffff` | 16.05:1 | Đạt AA |
| `ink-muted #575963` trên `page #f0f0ef` | 6.11:1 | Đạt AA |
| `ink-muted #575963` trên `surface #ffffff` | 6.97:1 | Đạt AA |
| Chữ trắng `#ffffff` trên nút `brand #951e34` | 8.36:1 | Đạt AA |
| Chữ trắng `#ffffff` trên nút `brand-hover #7b182b` | 10.46:1 | Đạt AA |
| Chữ trắng `#ffffff` trên nút `brand-active #641322` | 12.67:1 | Đạt AA |
| Chữ trắng `#ffffff` trên nút danger `#a32132` | 7.44:1 | Đạt AA |
| Chữ trắng `#ffffff` trên nền than `ink #202127` | 16.05:1 | Đạt AA |
| `ink-muted #575963` trên nền disabled `line-soft #d5d5d2` | 4.74:1 | Đạt AA |
| `brand-hover #7b182b` trên `brand-soft #f7e9ec` | 8.88:1 | Đạt AA; đáp án chọn |
| `ink #202127` trên `brand-soft #f7e9ec` | 13.62:1 | Đạt AA |
| `success #1f6b45` trên `success-soft #e8f4ec` | 5.72:1 | Đạt AA |
| `warning #805500` trên `warning-soft #fff3d6` | 5.92:1 | Đạt AA |
| `danger #a32132` trên `danger-soft #fbeaec` | 6.41:1 | Đạt AA |
| `info #175d8c` trên `info-soft #eaf3f9` | 6.27:1 | Đạt AA |
| `line #76777d` so với `surface #ffffff` | 4.54:1 | Đạt 3:1 cho viền thành phần |
| `brand #951e34` so với `surface #ffffff` (focus ring) | 8.36:1 | Đạt 3:1 cho focus |

Không dùng riêng màu để biểu thị trạng thái: badge cần nhãn chữ; lỗi cần thông điệp chữ (và có thể biểu tượng); trạng thái tải cần thông báo văn bản. `line-soft` là đường trang trí, không dùng làm viền duy nhất để phân biệt điều khiển tương tác.

## Component UI dùng chung

Các component nằm trong `src/components/ui/`, là function component và nhận `className`. Những component dựa trên phần tử HTML sẽ chuyển tiếp thuộc tính chuẩn/ARIA tương ứng.

### Cách import

Từ trang trong `src/pages/`, dùng đường dẫn `../components/ui/...`; từ component ngay trong `src/components/`, dùng `./ui/...`. Ví dụ:

```jsx
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import PageContainer from '../components/ui/PageContainer';
import PageHeader from '../components/ui/PageHeader';
```

### Props của component

| Component | Props riêng | Hành vi mặc định / thuộc tính |
|---|---|---|
| `Button` | `variant="primary\|secondary\|danger\|ghost"`, `size="sm\|md\|lg"`, `loading`, `loadingText` | Mặc định primary/md; `type="button"`; loading khóa nút, có spinner trang trí và chữ đọc được; nhận thuộc tính button như `disabled`, `onClick`, `aria-*`. |
| `Input` | `id`, `label`, `hint`, `error`, `className` | Input HTML; id tự sinh nếu bỏ trống; `className` áp vào input; nhận `type`, `name`, `value`, `onChange`, `disabled`, `aria-*` và thuộc tính input khác. |
| `Textarea` | `id`, `label`, `hint`, `error`, `className` | Textarea HTML có thể kéo cao; cùng quy ước label/id/error và thuộc tính native như Input. |
| `Select` | `id`, `label`, `hint`, `error`, `className`, `children` | Select HTML; truyền `<option>` qua children; cùng quy ước liên kết trợ năng như Input. |
| `Badge` | `kind="exam\|submission\|difficulty\|neutral"`, `status`, `children`, `className` | Exam chỉ nhận `draft/published`; submission chỉ nhận `in_progress/submitted`; difficulty chỉ nhận `easy/medium/hard`; neutral nhận nội dung chữ qua children. |
| `LoadingState` | `label`, `layout="inline\|block"`, `className` | Mặc định block và chữ “Đang tải dữ liệu…”; vùng `role="status"`, `aria-live="polite"`. |
| `ErrorState` | `title`, `message`, `onRetry`, `layout="inline\|block"`, `className` | Mặc định block; `role="alert"`; nút “Thử lại” gọi callback và disabled nếu chưa truyền callback. |
| `EmptyState` | `title`, `message`, `action`, `layout="inline\|block"`, `className` | Mặc định block; `role="status"`; action là slot React tùy chọn, thường truyền Button hoặc Link. |
| `PageContainer` | `as`, `maxWidth="4xl\|5xl\|6xl\|7xl\|full"`, `padding="none\|compact\|responsive"`, `className` | Mặc định div, max-width 6xl, padding responsive; chuyển tiếp thuộc tính HTML. |
| `PageHeader` | `eyebrow`, `title`, `description`, `actions`, `className` | Tiêu đề h1; actions nhận nội dung React; xếp dọc ở mobile, cạnh tiêu đề từ md. |

Ví dụ dùng trong một trang:

```jsx
<PageContainer as="section">
  <PageHeader
    eyebrow="Khu vực giảng viên"
    title="Quản lý đề thi"
    description="Tạo và theo dõi đề của bạn."
    actions={<Button>+ Tạo đề thi mới</Button>}
  />
  <Badge kind="exam" status="published" />
</PageContainer>
```

Ba trạng thái có ý nghĩa khác nhau: dùng loading khi đang chờ phản hồi, error khi yêu cầu thất bại và empty khi tải thành công nhưng danh sách rỗng. Không suy ra điểm 0 từ dữ liệu thiếu; chỉ hiển thị điểm cuối cùng khi submission có trạng thái `submitted` theo contract.

Ví dụ import trực tiếp, không cần thêm route:

```jsx
import Button from './components/ui/Button';
import Input from './components/ui/Input';
import Badge from './components/ui/Badge';

<Input label="Tên đề" name="title" error={errorMessage} />
<Badge kind="exam" status="published" />
<Button type="submit" loading={saving}>Lưu đề</Button>
```

## Responsive

- Thiết kế mobile-first. Dùng breakpoint mặc định Tailwind v4: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px; kiểm tra ít nhất ở 375px, 768px và 1280px.
- Ở 375px, nội dung không tạo cuộn ngang toàn trang; thẻ chuyển về một cột, vùng thao tác xếp lại hợp lý và vùng bấm chính cao tối thiểu 44px (không thấp hơn khoảng 40px).
- Ở tablet/desktop, dùng container tối đa 72rem (1152px, tương ứng `max-w-6xl`) và padding ngang 1rem trên điện thoại, 1.5rem từ `md`; không ép chiều rộng cố định lên `#root`.
- Tên đề/câu hỏi dài được phép xuống dòng (`overflow-wrap: anywhere` khi cần); chỉ cắt chữ khi có quy ước hiển thị đầy đủ qua cách khác.
- Bảng rộng đặt trong vùng cuộn ngang riêng, không làm tràn toàn trang.
- Header thu gọn phải giữ được điều hướng bàn phím và thông báo trạng thái menu cho công nghệ hỗ trợ.
- Dùng `PageContainer` cho bề rộng nội dung nhất quán (tối đa 72rem mặc định); cho phép trang cần rộng/hẹp chọn `maxWidth` khác.

## Accessibility

- Dùng phần tử HTML có ngữ nghĩa; mọi liên kết/nút dùng được bằng bàn phím.
- `:focus-visible` có viền 3px màu brand và khoảng cách với phần tử; không bỏ focus mà không thay thế.
- Mỗi input có `label` liên kết đúng qua `htmlFor`/`id`. Lỗi liên kết bằng `aria-describedby`, đặt `aria-invalid="true"`; vùng lỗi/tải dùng `role="alert"`, `role="status"` hoặc `aria-live` phù hợp.
- Nút menu có `aria-expanded` và `aria-controls`; menu có tên truy cập được, đóng bằng Escape.
- Header hiển thị điều hướng ngang từ 1024px; dưới ngưỡng này menu thu gọn để đủ chỗ cho tên hệ thống, các link và tài khoản giảng viên.
- Thêm liên kết bỏ qua điều hướng tới nội dung chính khi bố cục ứng dụng có vùng main ổn định.
- Tôn trọng `prefers-reduced-motion`; tránh chuyển động không cần thiết.
- Kiểm tra trạng thái hover, focus, disabled và lỗi bằng bàn phím cũng như chuột; giữ nhãn trạng thái rõ ràng.

## Quy ước tích hợp

- Tên component/file dùng PascalCase (`PageHeader.jsx`); props dùng camelCase (`onRetry`, `loadingText`). Token màu/chữ dùng tên ngữ nghĩa có namespace (`--color-*`, `--font-*`, `--text-ui-*`).
- Ưu tiên utility tạo từ tokens (`bg-page`, `text-ink`, `border-line`, `text-ui-body`). Không thêm hex, RGB hoặc utility màu tùy tiện trong trang; nếu thiếu màu ngữ nghĩa thì đề xuất token và kiểm tra tương phản trước.
- Không thay API, service, store, route, auth hay nghiệp vụ khi áp dụng component. Component chỉ nhận dữ liệu/trạng thái do trang hiện tại cung cấp.
- Giữ trạng thái tải, lỗi, rỗng tách biệt. Không đổi `undefined`/thiếu score thành 0; chỉ hiển thị điểm cuối cùng khi submission là `submitted`.
- Header hiện giữ nguyên các link theo role. Hiện `/login` và `/register` nằm ngoài `Layout`, vì vậy Navbar guest chưa xuất hiện trên hai route này; để thay đổi hành vi đó cần thống nhất riêng trước khi sửa route.

## Câu hỏi còn chờ nhóm chốt

1. Ba pastel, viền phụ và chữ phụ hiện là đề xuất ước lượng từ ảnh chụp; có cần điều chỉnh sau khi nhóm duyệt trực quan không?
2. “Đ” và dòng “Khoa Công nghệ thông tin” là nội dung logo tạm theo mockup; nhóm có logo/tên đơn vị chính thức cần thay không?
3. Header thu gọn dưới 1024px để vừa đủ chỗ cho bốn link giảng viên và tài khoản; nhóm có muốn dùng breakpoint khác không?
4. Có muốn đưa Navbar vào các route đăng nhập/đăng ký để hiển thị link guest không? Hiện routing đặt hai trang đó ngoài `Layout`.

## Kiểm tra nền tảng và tương thích trang cũ

### Đã kiểm tra

- `npm run build` trong `client`: thành công.
- `npm run lint` trong `client`: thành công, không có lỗi/cảnh báo được in ra.
- `git diff --check`: không phát hiện whitespace error.
- Quét các file nền tảng/preview tìm hex, RGB và utility màu trực tiếp: không có kết quả ngoài tokens; màu trong preview được đọc từ CSS custom properties.
- Mở `/ui-preview.html` ở viewport 375, 768 và 1280px. Lần lượt ghi nhận `innerWidth` 375/768/1280 và `documentElement.scrollWidth` 360/753/1265 (không có tràn ngang); PageHeader xếp dọc ở 375px, đặt vùng hành động cạnh tiêu đề từ 768px.
- DOM preview xác nhận nhãn label trỏ đúng id, mô tả/lỗi được liên kết qua `aria-describedby`, trường lỗi có `aria-invalid=true`, trạng thái dùng `role=status/alert`; các nút đang bật cao 40px trở lên. Tab đưa focus tới nút và có outline nhìn thấy.

### Chưa kiểm tra trực tiếp / rủi ro cần chủ trang rà lại

| Trang | Rủi ro thấy trong code sau khi style nền toàn cục đổi | Việc cần làm của chủ trang |
|---|---|---|
| `pages/ExamList.jsx` | Container ngoài dùng `text-white` trên nền trang sáng; tiêu đề có thể khó đọc. Loading `text-gray-400` cũng nằm trên nền trong suốt. Bảng khi đã có dữ liệu tự dùng nền xám đậm. | Đổi container/heading/loading sang bề mặt và token chữ khi người phụ trách trang tích hợp. |
| `pages/ExamDetail.jsx` | Loading dùng chữ trắng trên nền sáng; heading danh sách câu hỏi nằm ngoài panel nhưng kế thừa chữ trắng; trạng thái rỗng xám nhạt trên nền sáng. | Chuyển các trạng thái ngoài panel sang component/token phù hợp. |
| `pages/ExamForm.jsx` | Form chính nằm trong panel xám đậm nên còn dễ đọc, nhưng panel tối trên nền trang sáng và các màu xanh riêng chưa đồng bộ mockup. | Rà lại nền trang, panel và focus sau khi trang áp dụng token. |
| `pages/LoginPage.jsx`, `pages/RegisterPage.jsx` | Nền body chuyển sang `page`; form không nằm trong Layout. Nội dung/button còn dùng utility màu riêng. | Rà lại bố cục/form trên nền sáng; giữ luồng auth. |
| `pages/StudentExamListPage.jsx`, `pages/ExamTakingPage.jsx`, `pages/ExamResultPage.jsx`, `pages/SubmissionHistoryPage.jsx`, `pages/ProfilePage.jsx` | Nhận nền body và padding main mới; các màu slate/indigo/green/red hiện vẫn là utility Tailwind cũ nên có thể lệch palette, nhưng không bị token override. | Rà desktop/mobile và thay dần màu riêng bằng token/component khi tích hợp trang. |
| `pages/QuestionListPage.jsx`, `pages/QuestionFormPage.jsx`, `components/QuestionForm.jsx` | Có CSS màu blue/slate/red riêng và cỡ chữ theo utility; không tự chuyển sang palette brand. | Rà tính nhất quán màu/focus; giữ service và logic ngân hàng câu hỏi. |
| `pages/UserManagePage.jsx`, `pages/UserManagePage.css` | CSS còn biến template cũ như `--text`, `--text-h`, `--bg`, `--border` nhưng có fallback nên vẫn có giá trị; sắc tím/xám riêng chưa theo tokens. | Chủ trang thay biến cũ bằng tokens trong lần tích hợp giao diện. |

Build/lint không chứng minh trang cũ đã hiển thị đúng. Trong lượt rà nền tảng chưa đăng nhập vào tài khoản student/teacher; do đó chưa kiểm tra trực tiếp các trang được bảo vệ, hành vi logout hoặc menu Navbar trên hai role. `/login` và `/register` ngoài `Layout`, nên guest header hiện không được render ở đó. Navbar role links và xử lý Escape đã rà bằng mã nguồn, chưa qua thao tác trình duyệt trên trang app.
