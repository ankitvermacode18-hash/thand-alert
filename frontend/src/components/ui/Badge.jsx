const TONES = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/15',
  cyan: 'bg-ice-50 text-ice-700 ring-ice-600/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  orange: 'bg-ember-50 text-ember-700 ring-ember-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/15',
  navy: 'bg-navy-900 text-white ring-navy-900/10',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/10',
  white: 'bg-white/90 text-navy-800 ring-white/60 backdrop-blur',
  darkGlass: 'bg-white/10 text-white ring-white/15 backdrop-blur',
};

const DOTS = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  orange: 'bg-ember-500',
  red: 'bg-red-500',
  blue: 'bg-blue-500',
  cyan: 'bg-ice-500',
  slate: 'bg-slate-400',
};

export default function Badge({
  tone = 'slate',
  dot = false,
  pulse = false,
  icon: Icon,
  className = '',
  children,
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset ${
        TONES[tone] || TONES.slate
      } ${className}`}
    >
      {dot ? (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          {pulse ? (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                DOTS[tone] || DOTS.slate
              }`}
            />
          ) : null}
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${DOTS[tone] || DOTS.slate}`} />
        </span>
      ) : null}
      {Icon ? <Icon className="h-3 w-3" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
