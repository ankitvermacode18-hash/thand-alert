import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HandHeart, HeartHandshake, Menu, X } from 'lucide-react';
import Logo from '../ui/Logo';
import Button from '../ui/Button';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/shelters', label: 'Shelters' },
  { to: '/assistant', label: 'AI Assistant' },
  { to: '/volunteer', label: 'Volunteer' },
  { to: '/alerts', label: 'SMS Alerts' },
];

function navLinkClass({ isActive }) {
  return `rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 ${
    isActive
      ? 'bg-navy-50 font-semibold text-navy-950'
      : 'text-slate-600 hover:bg-slate-50 hover:text-navy-950'
  }`;
}

function mobileLinkClass({ isActive }) {
  return `rounded-xl px-3.5 py-2.5 text-[15px] transition-colors ${
    isActive
      ? 'bg-navy-50 font-semibold text-navy-950'
      : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-navy-950'
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Button to="/donate" variant="secondary" size="sm">
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            Donate
          </Button>
          <Button to="/request" size="sm">
            <HandHeart className="h-4 w-4" aria-hidden="true" />
            Get Help
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Button to="/request" size="sm" className="px-3.5">
            Get Help
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-t border-slate-200/70 bg-white/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} className={mobileLinkClass}>
                  {link.label}
                </NavLink>
              ))}
              <NavLink to="/track" className={mobileLinkClass}>
                Track a request
              </NavLink>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Button to="/donate" variant="secondary">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  Donate
                </Button>
                <Button to="/request">
                  <HandHeart className="h-4 w-4" aria-hidden="true" />
                  Get Help
                </Button>
              </div>
              <p className="mt-3 px-1 text-xs leading-relaxed text-slate-500">
                In a life-threatening emergency, call{' '}
                <a href="tel:112" className="font-semibold text-ember-700 underline-offset-2 hover:underline">
                  112
                </a>
                .
              </p>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
