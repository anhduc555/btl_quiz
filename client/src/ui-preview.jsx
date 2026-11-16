import { createRoot } from 'react-dom/client';
import './index.css';
import Button from './components/ui/Button';
import Input from './components/ui/Input';
import Textarea from './components/ui/Textarea';
import Select from './components/ui/Select';
import Badge from './components/ui/Badge';
import LoadingState from './components/ui/LoadingState';
import ErrorState from './components/ui/ErrorState';
import EmptyState from './components/ui/EmptyState';
import PageContainer from './components/ui/PageContainer';
import PageHeader from './components/ui/PageHeader';

const palette = [
  ['page', '#f0f0ef', 'Nền trang'],
  ['surface', '#ffffff', 'Bề mặt'],
  ['ink', '#202127', 'Chữ chính'],
  ['ink-muted', '#575963', 'Chữ phụ'],
  ['line', '#76777d', 'Viền thành phần'],
  ['line-soft', '#d5d5d2', 'Đường phân cách'],
  ['brand', '#951e34', 'Đỏ đô'],
  ['brand-hover', '#7b182b', 'Đỏ đô khi hover'],
  ['brand-active', '#641322', 'Đỏ đô khi nhấn'],
  ['brand-soft', '#f7e9ec', 'Nền đáp án chọn'],
  ['brand-disabled', '#8b6970', 'Đỏ đô disabled'],
  ['success', '#1f6b45', 'Chữ trạng thái thành công'],
  ['success-soft', '#e8f4ec', 'Nền thành công'],
  ['warning', '#805500', 'Chữ trạng thái cảnh báo'],
  ['warning-soft', '#fff3d6', 'Nền cảnh báo'],
  ['danger', '#a32132', 'Chữ trạng thái lỗi'],
  ['danger-soft', '#fbeaec', 'Nền lỗi'],
  ['info', '#175d8c', 'Chữ trạng thái thông tin'],
  ['info-soft', '#eaf3f9', 'Nền thông tin'],
];

const typeSizes = [
  ['--text-ui-label', '12px', 'Nhãn nhỏ'],
  ['--text-ui-caption', '14px', 'Nội dung phụ'],
  ['--text-ui-body', '16px', 'Nội dung cơ bản'],
  ['--text-ui-title-sm', '18px', 'Tiêu đề nhỏ'],
  ['--text-ui-title', '24px', 'Tiêu đề phần'],
  ['--text-ui-page-title', '30px', 'Tiêu đề trang'],
];

const radiusTokens = [
  ['3px', 'radius-sm'],
  ['4px', 'radius-md'],
  ['9999px', 'radius-pill'],
];

function TokenCard({ name, value, children }) {
  return (
    <article style={{ ...styles.card, boxShadow: 'var(--shadow-card)' }}>
      {children}
      <strong>{name}</strong>
      <code>{value}</code>
    </article>
  );
}

function UiPreview() {
  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Quiz Portal · UI Foundation</p>
        <h1 style={styles.title}>Bảng xem thử tokens</h1>
        <p style={{ color: 'var(--color-ink-muted)' }}>
          Trang độc lập để rà màu, chữ, bo góc và bóng đổ.
        </p>
      </header>

      <section style={styles.section} aria-labelledby="page-layout-title">
        <h2 id="page-layout-title" style={styles.sectionTitle}>PageContainer và PageHeader</h2>
        <PageContainer className="rounded-md border border-line-soft bg-surface py-5 shadow-card">
          <PageHeader
            eyebrow="Khu vực giảng viên"
            title="Quản lý đề thi với tên dài để kiểm tra xuống dòng"
            description="Mô tả trang nằm dưới tiêu đề; vùng hành động tự xếp lại trên màn hình nhỏ."
            actions={<Button>+ Tạo đề thi mới</Button>}
            className="mb-0"
          />
        </PageContainer>
      </section>

      <section style={styles.section} aria-labelledby="colors-title">
        <h2 id="colors-title" style={styles.sectionTitle}>Màu sắc</h2>
        <div style={styles.grid}>
          {palette.map(([name, value, label]) => (
            <TokenCard key={name} name={`--color-${name}`} value={value}>
              <div
                aria-label={`${label}: ${value}`}
                style={{ ...styles.swatch, backgroundColor: `var(--color-${name})` }}
              />
              <span style={styles.cardLabel}>{label}</span>
            </TokenCard>
          ))}
        </div>
        <div style={styles.samples}>
          <span style={styles.selectedSample}>Đáp án được chọn</span>
          <span style={styles.successSample}>Đã xuất bản / Đã nộp</span>
          <span style={styles.warningSample}>Bản nháp / Đang làm</span>
          <button type="button" style={styles.primaryButton}>Nút chính</button>
          <button type="button" style={styles.darkButton}>Nút nền than</button>
        </div>
      </section>

      <section style={styles.section} aria-labelledby="type-title">
        <h2 id="type-title" style={styles.sectionTitle}>Cỡ chữ và font</h2>
        <div style={styles.typeList}>
          {typeSizes.map(([token, size, label]) => (
            <div key={token} style={{ ...styles.typeRow, fontSize: size }}>
              <span>{label}: Tiếng Việt có dấu</span><code>{token} · {size}</code>
            </div>
          ))}
          <p style={{ ...styles.fontSample, fontFamily: 'var(--font-serif)' }}>
            Serif — Câu hỏi và nội dung đọc dài
          </p>
          <p style={{ ...styles.fontSample, fontFamily: 'var(--font-mono)' }}>
            Mono — SELECT HoTen FROM SINHVIEN;
          </p>
        </div>
      </section>

      <section style={styles.section} aria-labelledby="components-title">
        <h2 id="components-title" style={styles.sectionTitle}>Component dùng chung</h2>
        <div style={styles.componentGrid}>
          <div style={styles.componentCard}>
            <h3 style={styles.componentTitle}>Button</h3>
            <div style={styles.samples}>
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="ghost">Ghost</Button>
              <Button loading>Đang gửi</Button>
              <Button disabled>Disabled</Button>
            </div>
          </div>
          <div style={styles.componentCard}>
            <h3 style={styles.componentTitle}>Badge theo contract</h3>
            <div style={styles.samples}>
              <Badge kind="exam" status="draft" />
              <Badge kind="exam" status="published" />
              <Badge kind="submission" status="in_progress" />
              <Badge kind="submission" status="submitted" />
              <Badge kind="difficulty" status="easy" />
              <Badge kind="difficulty" status="medium" />
              <Badge kind="difficulty" status="hard" />
              <Badge>Trung tính</Badge>
            </div>
          </div>
          <div style={styles.componentCard}>
            <h3 style={styles.componentTitle}>Trường biểu mẫu</h3>
            <div style={styles.formStack}>
              <Input label="Tên đề" placeholder="Nhập tên đề" hint="Gợi ý được liên kết với ô nhập." />
              <Input label="Email" type="email" value="email-sai" readOnly error="Địa chỉ email chưa đúng." />
              <Textarea label="Mô tả" placeholder="Nhập nội dung" rows={3} />
              <Select label="Độ khó" defaultValue="easy">
                <option value="easy">Dễ</option>
                <option value="medium">Trung bình</option>
                <option value="hard">Khó</option>
              </Select>
            </div>
          </div>
          <div style={styles.componentCard}>
            <h3 style={styles.componentTitle}>Trạng thái</h3>
            <LoadingState label="Đang tải câu hỏi..." />
            <ErrorState title="Không tải được câu hỏi" message="Kiểm tra kết nối rồi thử lại." onRetry={() => {}} />
            <EmptyState title="Chưa có câu hỏi" message="Thêm câu hỏi để bắt đầu tạo đề." action={<Button size="sm">Thêm câu hỏi</Button>} />
            <div style={styles.inlineStates}>
              <LoadingState layout="inline" label="Đang tải thêm..." />
              <ErrorState layout="inline" title="" message="Tải thất bại." onRetry={() => {}} />
              <EmptyState layout="inline" title="" message="Chưa có câu hỏi." action={<Button size="sm" variant="secondary">+ Thêm</Button>} />
            </div>
          </div>
        </div>
      </section>

      <section style={styles.section} aria-labelledby="shape-title">
        <h2 id="shape-title" style={styles.sectionTitle}>Bo góc và bóng</h2>
        <div style={styles.grid}>
          {radiusTokens.map(([value, name]) => (
            <TokenCard key={name} name={`--${name}`} value={value}>
              <div style={{ ...styles.shapeSample, borderRadius: `var(--${name})` }} />
            </TokenCard>
          ))}
          <TokenCard name="--shadow-card" value="bóng nhẹ">
            <div style={{ ...styles.shapeSample, boxShadow: 'var(--shadow-card)' }} />
          </TokenCard>
          <TokenCard name="--shadow-raised" value="bóng nổi">
            <div style={{ ...styles.shapeSample, boxShadow: 'var(--shadow-raised)' }} />
          </TokenCard>
        </div>
      </section>
    </main>
  );
}

const styles = {
  page: { maxWidth: 1120, margin: '0 auto', padding: '32px 20px 56px', color: 'var(--color-ink)' },
  header: { marginBottom: 32 },
  eyebrow: { color: 'var(--color-brand)', fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' },
  title: { margin: '8px 0', fontSize: 32, lineHeight: 1.2 },
  section: { marginTop: 32 },
  sectionTitle: { margin: '0 0 16px', fontSize: 20 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 },
  card: { minWidth: 0, padding: 12, border: '1px solid var(--color-line-soft)', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', display: 'grid', gap: 6 },
  swatch: { height: 48, border: '1px solid var(--color-line-soft)', borderRadius: 'var(--radius-sm)' },
  cardLabel: { color: 'var(--color-ink-muted)', fontSize: 13 },
  samples: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 16 },
  selectedSample: { padding: '8px 12px', color: 'var(--color-brand-hover)', background: 'var(--color-brand-soft)', borderLeft: '3px solid var(--color-brand)', borderRadius: 'var(--radius-sm)' },
  successSample: { padding: '8px 12px', color: 'var(--color-success)', background: 'var(--color-success-soft)', borderRadius: 'var(--radius-pill)' },
  warningSample: { padding: '8px 12px', color: 'var(--color-warning)', background: 'var(--color-warning-soft)', borderRadius: 'var(--radius-pill)' },
  primaryButton: { minHeight: 44, padding: '8px 16px', color: 'var(--color-surface)', background: 'var(--color-brand)', border: 0, borderRadius: 'var(--radius-md)', font: 'inherit', cursor: 'pointer' },
  darkButton: { minHeight: 44, padding: '8px 16px', color: 'var(--color-surface)', background: 'var(--color-ink)', border: 0, borderRadius: 'var(--radius-md)', font: 'inherit', cursor: 'pointer' },
  typeList: { display: 'grid', gap: 10 },
  componentGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', alignItems: 'start', gap: 16 },
  componentCard: { display: 'grid', gap: 12, minWidth: 0, padding: 16, background: 'var(--color-surface)', border: '1px solid var(--color-line-soft)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-card)' },
  componentTitle: { margin: 0, fontSize: 18 },
  formStack: { display: 'grid', gap: 14 },
  inlineStates: { display: 'grid', gap: 12, paddingTop: 12, borderTop: '1px solid var(--color-line-soft)' },
  typeRow: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, padding: '10px 12px', background: 'var(--color-surface)', border: '1px solid var(--color-line-soft)', borderRadius: 'var(--radius-sm)' },
  fontSample: { padding: 12, background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)' },
  shapeSample: { height: 48, border: '2px solid var(--color-brand)', background: 'var(--color-brand-soft)' },
};

export default UiPreview;

createRoot(document.getElementById('ui-preview-root')).render(<UiPreview />);
