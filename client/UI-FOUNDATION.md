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

Các component nằm trong `src/components/ui/`, dùng function component, nhận `className` và chuyển tiếp các thuộc tính HTML/ARIA phù hợp:

- `Button`: `variant` gồm `primary`, `secondary`, `danger`, `ghost`; `size` gồm `sm`, `md`, `lg`; `loading` khóa nút và hiển thị thông báo đọc được.
- `Input`, `Textarea`, `Select`: nhận `label`, `hint`, `error`; tạo id nếu không được truyền, nối label bằng `htmlFor`, và liên kết gợi ý/lỗi qua `aria-describedby` cùng `aria-invalid`.
- `Badge`: `kind="exam"` với `draft/published`; `kind="submission"` với `in_progress/submitted`; `kind="difficulty"` với `easy/medium/hard`; mặc định là badge trung tính. Nội dung có nhãn tiếng Việt.
- `LoadingState`: vùng `role="status"`/`aria-live="polite"` có spinner trang trí và chữ thông báo; nhận `layout="inline"` hoặc `layout="block"`.
- `ErrorState`: vùng `role="alert"` hiển thị message và nút “Thử lại”; nút được bật khi có callback `onRetry`; nhận `layout="inline"` hoặc `layout="block"`.
- `EmptyState`: vùng `role="status"` hiển thị tiêu đề, mô tả và slot `action` tùy chọn; nhận `layout="inline"` hoặc `layout="block"`.
- `PageContainer`: container co giãn, mặc định `max-w-6xl` với padding `px-4 sm:px-6 lg:px-8`; hỗ trợ `maxWidth`, `padding`, `as`, `className` và thuộc tính HTML.
- `PageHeader`: nhận `eyebrow`, `title`, `description`, `actions` và `className`; ở màn hình nhỏ xếp dọc, từ `md` đặt hành động cạnh khối tiêu đề.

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
