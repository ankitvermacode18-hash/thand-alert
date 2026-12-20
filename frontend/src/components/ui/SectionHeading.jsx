export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  className = '',
}) {
  return (
    <div className={`${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow ? (
        <p
          className={`text-xs font-bold uppercase tracking-[0.16em] ${
            light ? 'text-ice-300' : 'text-ice-700'
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2 className={`mt-2.5 text-3xl font-extrabold sm:text-[34px] sm:leading-[1.15] ${light ? 'text-white' : 'text-navy-950'}`}>
        {title}
      </h2>
      {description ? (
        <p className={`mt-3.5 text-base leading-relaxed ${light ? 'text-navy-200' : 'text-slate-600'}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
