import { motion } from 'framer-motion';

const COLORS = {
  low: '#059669',
  moderate: '#d97706',
  high: '#ea580c',
  severe: '#dc2626',
};

export default function RiskGauge({ level = 'low', score = 0 }) {
  const color = COLORS[level] || COLORS.low;
  const clamped = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const r = 84;
  const cx = 110;
  const cy = 104;
  const path = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const length = Math.PI * r;
  const dash = (length * clamped) / 100;

  return (
    <div className="relative mx-auto w-full max-w-[250px]">
      <svg
        viewBox="0 0 220 124"
        className="w-full"
        role="img"
        aria-label={`Cold-wave risk score ${clamped} out of 100`}
      >
        <path d={path} fill="none" stroke="#e2e8f0" strokeWidth="16" strokeLinecap="round" />
        <motion.path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${length} ${length}`}
          initial={{ strokeDashoffset: length }}
          animate={{ strokeDashoffset: length - dash }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center">
        <p className="font-display text-[34px] font-extrabold leading-none text-navy-950">
          {clamped}
          <span className="text-base font-bold text-slate-400">/100</span>
        </p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Risk score
        </p>
      </div>
    </div>
  );
}
