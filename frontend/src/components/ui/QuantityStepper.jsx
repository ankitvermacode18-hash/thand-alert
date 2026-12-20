import { Minus, Plus } from 'lucide-react';
import { controlClass } from './Field';

const STEP_BTN =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-800 shadow-sm transition-colors hover:border-ice-300 hover:bg-ice-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white';

export default function QuantityStepper({
  id,
  name,
  value,
  onChange,
  min = 1,
  max = 20,
  error,
  ariaLabel = 'quantity',
}) {
  const num = Number(value);
  const valid = Number.isInteger(num);
  const step = (delta) => {
    const base = valid ? num : min;
    onChange(String(Math.min(max, Math.max(min, base + delta))));
  };

  return (
    <div className="flex items-stretch gap-2">
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={valid && num <= min}
        aria-label={`Decrease ${ariaLabel}`}
        className={STEP_BTN}
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        id={id}
        name={name}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${controlClass(Boolean(error))} text-center font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
      />
      <button
        type="button"
        onClick={() => step(1)}
        disabled={valid && num >= max}
        aria-label={`Increase ${ariaLabel}`}
        className={STEP_BTN}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
