import { Link } from 'react-router-dom';
import { Snowflake } from 'lucide-react';

export default function Logo({ light = false, className = '' }) {
  return (
    <Link
      to="/"
      className={`group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 focus-visible:ring-offset-2 rounded-lg ${className}`}
      aria-label="ThandAlert home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-600 to-ice-500 text-white shadow-[0_10px_22px_-10px_rgba(37,99,235,0.85)] transition-transform duration-200 group-hover:scale-105">
        <Snowflake className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span
        className={`font-display text-[19px] font-extrabold tracking-tight ${
          light ? 'text-white' : 'text-navy-950'
        }`}
      >
        Thand<span className={light ? 'text-ice-300' : 'text-ice-600'}>Alert</span>
      </span>
    </Link>
  );
}
