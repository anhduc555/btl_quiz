// Class dùng chung cho các trang teacher (token theo FRONTEND_DESIGN_PLAN):
// nền #f0f0ef, bề mặt trắng, chữ #202127, đỏ đô #951e34.
// TODO: khi A chốt component/token chung thì thay các hằng số này bằng token của A.

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#951e34]';
const btn =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold no-underline transition disabled:cursor-not-allowed disabled:opacity-60 ' +
  focus;

export const styles = {
  page: 'mx-auto w-full max-w-6xl px-1 py-6 text-left text-[#202127] sm:py-8',
  card: 'rounded-xl border border-[#dcdcda] bg-white shadow-sm',
  btnPrimary: `${btn} bg-[#951e34] text-white hover:bg-[#7d182b]`,
  btnSecondary: `${btn} border border-[#c9c9c6] bg-white text-[#202127] hover:bg-[#f0f0ef]`,
  btnDanger: `${btn} border border-[#e3b4bc] bg-white text-[#951e34] hover:bg-[#fbeff1]`,
  btnSmall: 'min-h-9 px-3 py-1.5',
  link: `font-semibold text-[#951e34] no-underline hover:underline ${focus}`,
  label: 'mb-1.5 block text-sm font-semibold text-[#202127]',
  input:
    'w-full rounded-lg border border-[#c9c9c6] bg-white px-3 py-2 text-base text-[#202127] outline-none transition placeholder:text-[#8a8a87] focus:border-[#951e34] focus:ring-2 focus:ring-[#951e34]/20 disabled:bg-[#f0f0ef]',
  th: 'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[#5b5c63]',
  muted: 'text-sm text-[#5b5c63]',
};
