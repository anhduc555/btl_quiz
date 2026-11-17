# Shared UI conventions

Use this folder for page structure and control components. The current components keep their existing prop APIs; this change only completes their visual and disabled/error behavior. Check with the foundation owner before renaming a component or changing its props.

## Design tokens

Tokens are defined in `src/index.css` and are available as Tailwind utilities or CSS variables. Prefer these semantic names to page-specific colors.

| Purpose | Token | Value |
|---|---|---|
| Page background | `page` | `#f0f0ef` |
| Surface | `surface` | `#ffffff` |
| Main text | `ink` | `#202127` |
| Muted text | `ink-muted` | `#575963` |
| Borders | `line`, `line-soft` | `#76777d`, `#d5d5d2` |
| Brand | `brand` | `#951e34` |
| Brand hover/active/soft | `brand-hover`, `brand-active`, `brand-soft` | `#7b182b`, `#641322`, `#f7e9ec` |
| Status | `success`, `warning`, `danger`, `info` and matching `*-soft` | Defined in `index.css` |
| Font | `font-sans`, `font-serif`, `font-mono` | UI sans; serif/mono only for focused content |
| Radius | `rounded-sm`, `rounded-md`, `rounded-pill` | Small square corners; pill for badges |

Spacing should follow the existing Tailwind scale (`gap-4`, `p-4`, `py-6`, etc.). Use `--spacing-page` and `--spacing-section` where a page needs the named page/section rhythm. Avoid adding new hex colors or one-off shadows for a page.

## Import and use

```jsx
import Badge from './components/ui/Badge';
import Button from './components/ui/Button';
import EmptyState from './components/ui/EmptyState';
import ErrorState from './components/ui/ErrorState';
import Field from './components/ui/Field';
import Input from './components/ui/Input';
import LoadingState from './components/ui/LoadingState';
import PageContainer from './components/ui/PageContainer';
import PageHeader from './components/ui/PageHeader';
import Select from './components/ui/Select';
import Textarea from './components/ui/Textarea';
```

Example for a teacher page rendered inside the shared `Layout`:

```jsx
<section className="space-y-6">
  <PageHeader
    eyebrow="Khu vực giảng viên"
    title="Ngân hàng câu hỏi"
    description="Quản lý câu hỏi dùng trong các đề thi."
    actions={<Button onClick={onCreate}>Thêm câu hỏi</Button>}
  />
  <Input label="Tên đề" name="title" value={title} onChange={onChange} />
  <Select label="Môn học" value={subject} onChange={onSubjectChange}>
    <option value="">Chọn môn học</option>
  </Select>
  <Textarea label="Ghi chú" value={note} onChange={onNoteChange} />
  <Badge kind="exam" status="draft" />
</section>
```

`Input`, `Select` and `Textarea` accept normal native control props plus `id`, `label`, `hint`, `error` and `className`. Use `label` for visible labels; if a control has no visible label, pass a native `aria-label`. `Field` is available when a custom control needs the same label/hint/error treatment. Keep an error message in `error`; the component sets `aria-invalid` and connects the help/error text for assistive technology.

`Button` supports `variant="primary|secondary|danger|ghost"`, `size="sm|md|lg"`, `loading`, `loadingText`, `disabled`, `type` and native button props. Loading disables the button and announces the loading label. Use `type="submit"` only for form submission. Buttons have at least a 44px target height.

`Badge` accepts `kind="exam|submission|difficulty"` and `status`; unknown statuses use the neutral token style. `LoadingState` takes `label` and optional `layout="inline"`. `ErrorState` takes `title`, `message`, optional `onRetry` and optional inline layout; it only shows Retry when a handler is supplied. `EmptyState` takes `title`, `message`, optional `action` and optional inline layout.

`PageHeader` accepts `eyebrow`, `title`, `description`, `actions` and `className`. `PageContainer` accepts `as`, `maxWidth` (`4xl|5xl|6xl|7xl|full`), `padding` (`none|compact|responsive`) and normal element props. `Field` accepts `id`, `label`, `hint`, `error`, `children` and `className`.

## Page frame and accessibility

- `Layout` owns the site Navbar, skip link and the single `<main id="main-content">` around the route outlet. Pages rendered there must not add another `<main>` or a second global Navbar.
- Use `PageHeader` for the page title/actions; its `<header>` is a section header inside the shared main region.
- `PageContainer` is already applied by `Layout`. Do not wrap an ordinary route in another max-width `PageContainer`; use the current main width. For a standalone surface such as Navbar content, use `PageContainer` directly.
- Navbar items are selected by authenticated role: teachers see exams/questions/users/profile; students see exams/history/profile. The mobile toggle exposes expanded state, supports Escape, and all controls retain visible keyboard focus. The skip link targets the Layout main region.
- Keep page state explicit: render `LoadingState`, `ErrorState` or `EmptyState` instead of styling each state independently. Do not alter API services, authorization or exam scoring while working on UI.

## Coordination

Before changing a shared component name or prop contract, agree the change with D and update this guide with the migration. Keep foundation changes in a separate reviewable commit from feature-page work when the team is preparing commits.
