import Badge from './Badge';

export const RISK_TONES = {
  low: 'emerald',
  moderate: 'amber',
  high: 'orange',
  severe: 'red',
};

export const RISK_LABELS = {
  low: 'Low risk',
  moderate: 'Moderate risk',
  high: 'High risk',
  severe: 'Severe risk',
};

export default function RiskPill({ level = 'low', label, pulse = false, className = '' }) {
  const tone = RISK_TONES[level] || 'slate';
  return (
    <Badge
      tone={tone}
      dot
      pulse={pulse || level === 'severe'}
      className={`px-3 py-1.5 text-xs ${className}`}
    >
      {label || RISK_LABELS[level] || 'Risk'}
    </Badge>
  );
}
