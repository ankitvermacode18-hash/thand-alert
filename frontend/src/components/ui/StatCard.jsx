import Card from './Card';

const TONES = {
  blue: 'bg-blue-50 text-blue-700',
  cyan: 'bg-ice-50 text-ice-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  orange: 'bg-ember-50 text-ember-700',
  red: 'bg-red-50 text-red-700',
  navy: 'bg-navy-50 text-navy-800',
};

export default function StatCard({ icon: Icon, label, value, sub, tone = 'blue', className = '' }) {
  return (
    <Card className={`p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 font-display text-[26px] font-extrabold leading-none tracking-tight text-navy-950">
            {value}
          </p>
          {sub ? <p className="mt-2 text-xs leading-relaxed text-slate-500">{sub}</p> : null}
        </div>
        {Icon ? (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              TONES[tone] || TONES.blue
            }`}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
        ) : null}
      </div>
    </Card>
  );
}
