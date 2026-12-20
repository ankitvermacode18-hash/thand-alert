import { forwardRef } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

export function controlClass(error, withLeading = false) {
  const padding = withLeading ? 'pl-11 pr-3.5' : 'px-3.5';
  return [
    'w-full rounded-xl border bg-white py-2.5 text-sm text-navy-950 shadow-sm transition-colors placeholder:text-slate-400',
    padding,
    'focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
    error
      ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
      : 'border-slate-200 hover:border-slate-300 focus:border-ice-500 focus:ring-ice-100',
  ].join(' ');
}

export function Field({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-navy-800">
        {label}
        {required ? (
          <span className="ml-0.5 text-ember-600" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600"
        >
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input(
  { id, error, className = '', leading, ...rest },
  ref
) {
  const cls = `${controlClass(error, Boolean(leading))} ${className}`;
  const describedBy = error ? `${id}-error` : undefined;
  if (leading) {
    return (
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-sm font-semibold text-slate-500">
          {leading}
        </span>
        <input
          id={id}
          ref={ref}
          className={cls}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      </div>
    );
  }
  return (
    <input
      id={id}
      ref={ref}
      className={cls}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={describedBy}
      {...rest}
    />
  );
});

export const Select = forwardRef(function Select({ id, error, className = '', children, ...rest }, ref) {
  return (
    <div className="relative">
      <select
        id={id}
        ref={ref}
        className={`${controlClass(error)} cursor-pointer appearance-none pr-9 ${className}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { id, error, className = '', rows = 3, ...rest },
  ref
) {
  return (
    <textarea
      id={id}
      ref={ref}
      rows={rows}
      className={`${controlClass(error)} resize-y leading-relaxed ${className}`}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...rest}
    />
  );
});
