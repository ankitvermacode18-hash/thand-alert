import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const BASE =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-blue-700 to-ice-600 text-white shadow-[0_12px_26px_-12px_rgba(29,78,216,0.7)] hover:from-blue-800 hover:to-ice-700 hover:shadow-[0_16px_32px_-12px_rgba(29,78,216,0.75)] active:scale-[0.98]',
  secondary:
    'border border-slate-200 bg-white text-navy-900 shadow-sm hover:border-ice-300 hover:bg-ice-50/60 active:scale-[0.98]',
  navy: 'bg-navy-900 text-white shadow-sm hover:bg-navy-800 active:scale-[0.98]',
  ghost: 'text-navy-700 hover:bg-navy-50 hover:text-navy-950',
  soft: 'border border-ice-100 bg-ice-50 text-ice-800 hover:bg-ice-100 active:scale-[0.98]',
  danger: 'bg-ember-600 text-white shadow-sm hover:bg-ember-700 active:scale-[0.98]',
  light: 'border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20 active:scale-[0.98]',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10',
};

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return `${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  loadingText,
  disabled,
  children,
  to,
  href,
  type = 'button',
  ...rest
}) {
  const classes = buttonClasses({ variant, size, className });
  const content = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {loading && loadingText ? loadingText : children}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href && !disabled) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  );
}
