const maxWidths = {
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-none',
};

const paddings = {
  none: 'px-0',
  compact: 'px-3 sm:px-4',
  responsive: 'px-4 sm:px-6 lg:px-8',
};

/** Container dùng chung, co giãn theo màn hình thay vì ép chiều rộng cố định. */
export default function PageContainer({
  as: Element = 'div',
  maxWidth = '6xl',
  padding = 'responsive',
  className = '',
  children,
  ...props
}) {
  return (
    <Element
      {...props}
      className={`mx-auto w-full ${maxWidths[maxWidth] || maxWidths['6xl']} ${paddings[padding] || paddings.responsive} ${className}`.trim()}
    >
      {children}
    </Element>
  );
}
