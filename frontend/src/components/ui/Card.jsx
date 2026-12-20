export default function Card({ as: Tag = 'div', className = '', hover = false, children, ...rest }) {
  return (
    <Tag
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-soft ${
        hover
          ? 'transition-all duration-300 hover:-translate-y-0.5 hover:border-ice-200 hover:shadow-card'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
