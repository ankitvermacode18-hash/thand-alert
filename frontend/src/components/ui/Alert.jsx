const TONES = {
  info: ['border-ice-200 bg-ice-50/70 text-ice-900', 'text-ice-600'],
  warning: ['border-amber-200 bg-amber-50/80 text-amber-900', 'text-amber-600'],
  demo: ['border-amber-200 bg-amber-50/70 text-amber-900', 'text-amber-600'],
  danger: ['border-red-200 bg-red-50/80 text-red-900', 'text-red-600'],
  success: ['border-emerald-200 bg-emerald-50/80 text-emerald-900', 'text-emerald-600'],
};

const DEFAULT_ICONS = {
  info: 'info',
  warning: 'warning',
  demo: 'demo',
  danger: 'danger',
  success: 'success',
};

import { AlertCircle, AlertTriangle, CheckCircle2, FlaskConical, Info } from 'lucide-react';

const ICONS = {
  info: Info,
  warning: AlertTriangle,
  demo: FlaskConical,
  danger: AlertCircle,
  success: CheckCircle2,
};

export default function Alert({ tone = 'info', title, children, icon, className = '' }) {
  const [wrap, iconColor] = TONES[tone] || TONES.info;
  const Icon = icon || ICONS[DEFAULT_ICONS[tone] || 'info'] || Info;
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'note'}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${wrap} ${className}`}
    >
      <Icon className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${iconColor}`} aria-hidden="true" />
      <div className="min-w-0 leading-relaxed">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={title ? 'mt-0.5 opacity-90' : ''}>{children}</div> : null}
      </div>
    </div>
  );
}
