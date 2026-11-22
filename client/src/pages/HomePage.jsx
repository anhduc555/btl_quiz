import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const linkStyles = {
  primary: 'border-brand bg-brand text-surface hover:border-brand-hover hover:bg-brand-hover',
  secondary: 'border-line bg-surface text-ink hover:bg-page',
};

function ActionLink({ to, variant = 'primary', children }) {
  return (
    <Link
      to={to}
      className={`inline-flex min-h-12 items-center justify-center rounded-md border px-5 py-3 text-ui-body font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${linkStyles[variant]}`}
    >
      {children}
    </Link>
  );
}

const audiences = [
  {
    title: 'Dành cho sinh viên',
    description: 'Xem đề đã mở, làm bài theo thời gian quy định và xem lại kết quả.',
    icon: '01',
    className: 'border-info/25 bg-info-soft',
  },
  {
    title: 'Dành cho giảng viên',
    description: 'Quản lý ngân hàng câu hỏi, tạo đề thi và chuẩn bị nội dung kiểm tra.',
    icon: '02',
    className: 'border-brand/20 bg-brand-soft',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';
  const primaryPath = user ? (isTeacher ? '/teacher/exams' : '/exams') : '/login';
  const primaryLabel = user ? (isTeacher ? 'Quản lý đề thi' : 'Xem đề thi') : 'Đăng nhập';

  return (
    <div className='mx-auto max-w-6xl space-y-10 sm:space-y-14'>
      <section className='relative overflow-hidden rounded-xl border border-line-soft bg-surface shadow-card'>
        <div className='absolute inset-y-0 right-0 hidden w-2/5 bg-brand-soft md:block' aria-hidden='true' />
        <div className='relative grid gap-8 px-5 py-10 sm:px-9 sm:py-14 md:grid-cols-[1.2fr_0.8fr] md:items-center md:px-12'>
          <div>
            <p className='mb-3 text-ui-label font-bold uppercase tracking-[0.14em] text-brand'>
              Cổng thi trắc nghiệm trực tuyến
            </p>
            <h1 className='max-w-2xl text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl'>
              Học tập và đánh giá kiến thức, trên cùng một nền tảng
            </h1>
            <p className='mt-5 max-w-2xl text-ui-body leading-7 text-ink-muted sm:text-lg'>
              Sinh viên làm bài và theo dõi kết quả. Giảng viên xây dựng ngân hàng câu hỏi
              và tổ chức đề thi trong một không gian chung.
            </p>

            <div className='mt-7 flex flex-wrap gap-3'>
              <ActionLink to={primaryPath}>{primaryLabel}</ActionLink>
              {!user && <ActionLink to='/register' variant='secondary'>Tạo tài khoản</ActionLink>}
              {user && (
                <ActionLink to={isTeacher ? '/teacher/questions' : '/submissions/history'} variant='secondary'>
                  {isTeacher ? 'Ngân hàng câu hỏi' : 'Lịch sử làm bài'}
                </ActionLink>
              )}
            </div>
          </div>

          <div className='rounded-lg border border-brand/20 bg-surface p-5 shadow-raised sm:p-6'>
            <p className='text-ui-label font-bold uppercase tracking-[0.12em] text-brand'>Bắt đầu nhanh</p>
            <ol className='mt-5 space-y-5'>
              <li className='flex gap-4'>
                <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-ui-caption font-bold text-surface'>1</span>
                <div>
                  <h2 className='font-semibold text-ink'>Đăng nhập tài khoản</h2>
                  <p className='mt-1 text-ui-caption text-ink-muted'>Vào đúng khu vực dành cho vai trò của bạn.</p>
                </div>
              </li>
              <li className='flex gap-4'>
                <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-ui-caption font-bold text-surface'>2</span>
                <div>
                  <h2 className='font-semibold text-ink'>Chọn công việc cần làm</h2>
                  <p className='mt-1 text-ui-caption text-ink-muted'>Làm bài thi hoặc chuẩn bị câu hỏi và đề thi.</p>
                </div>
              </li>
              <li className='flex gap-4'>
                <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-ui-caption font-bold text-surface'>3</span>
                <div>
                  <h2 className='font-semibold text-ink'>Theo dõi kết quả</h2>
                  <p className='mt-1 text-ui-caption text-ink-muted'>Xem lại kết quả và lịch sử bài làm của bạn.</p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby='audience-heading'>
        <div className='mb-5 max-w-2xl'>
          <p className='text-ui-label font-bold uppercase tracking-[0.12em] text-brand'>Một hệ thống, hai vai trò</p>
          <h2 id='audience-heading' className='mt-2 text-ui-page-title font-bold text-ink'>
            Công cụ phù hợp cho từng người dùng
          </h2>
        </div>
        <div className='grid gap-4 md:grid-cols-2'>
          {audiences.map((audience) => (
            <article key={audience.title} className={`rounded-lg border p-5 sm:p-6 ${audience.className}`}>
              <span className='text-ui-caption font-bold tracking-[0.12em] text-brand'>{audience.icon}</span>
              <h3 className='mt-3 text-ui-title-sm font-bold text-ink'>{audience.title}</h3>
              <p className='mt-2 max-w-xl text-ui-body leading-6 text-ink-muted'>{audience.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
