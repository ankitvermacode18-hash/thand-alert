import { useId } from 'react';

export default function Sparkline({
  data = [],
  className = '',
  stroke = '#0891b2',
  fill = '#22a3c8',
  height = 72,
  label = 'Hourly temperature trend',
}) {
  const gradId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const temps = data.map((d) => Number(d.temp)).filter((n) => Number.isFinite(n));
  if (temps.length < 2) return null;

  const width = 320;
  const pad = 8;
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const span = Math.max(max - min, 1);
  const stepX = (width - pad * 2) / Math.max(temps.length - 1, 1);
  const pts = temps.map((t, i) => [pad + i * stepX, pad + (1 - (t - min) / span) * (height - pad * 2)]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const areaPath = `M ${pts[0][0].toFixed(1)},${height - pad} L ${pts
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' L ')} L ${pts[pts.length - 1][0].toFixed(1)},${height - pad} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} stopOpacity="0.28" />
          <stop offset="100%" stopColor={fill} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <polyline
        points={line}
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={pts[0][0]} cy={pts[0][1]} r="3.2" fill="#ffffff" stroke={stroke} strokeWidth="2.2" />
      <circle
        cx={pts[pts.length - 1][0]}
        cy={pts[pts.length - 1][1]}
        r="3.2"
        fill="#ffffff"
        stroke={stroke}
        strokeWidth="2.2"
      />
    </svg>
  );
}
