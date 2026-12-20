import { ArrowRight, Snowflake } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

const QUICK_LINKS = [
  { to: '/dashboard', label: 'Cold Wave Dashboard', description: 'Today’s weather and risk level' },
  { to: '/shelters', label: 'Night Shelter Finder', description: 'Demo shelters and bed availability' },
  { to: '/request', label: 'Request Blankets', description: 'Ask for blankets for someone in need' },
  { to: '/donate', label: 'Donate Blankets', description: 'Pledge blankets for pickup' },
  { to: '/assistant', label: 'AI Safety Assistant', description: 'Hindi and English cold-wave guidance' },
  { to: '/alerts', label: 'SMS Alerts', description: 'Subscribe to cold-wave SMS alerts' },
];

export default function NotFound() {
  useDocumentTitle('Page Not Found');

  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-grid-light opacity-40"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-ice-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl"
        aria-hidden="true"
      />
      <Snowflake
        className="pointer-events-none absolute right-[8%] top-16 hidden h-24 w-24 animate-float-slow text-ice-400/20 lg:block"
        aria-hidden="true"
      />
      <Snowflake
        className="pointer-events-none absolute bottom-24 left-[6%] hidden h-16 w-16 animate-float-slow text-ice-300/15 lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:py-28">
        <Badge tone="darkGlass" dot pulse className="px-3 py-1.5 text-xs">
          Error 404
        </Badge>

        <p className="mt-6 bg-gradient-to-b from-white via-ice-100 to-ice-400/70 bg-clip-text font-display text-[88px] font-extrabold leading-none tracking-tight text-transparent sm:text-[128px]">
          404
        </p>

        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          This page has drifted off in the cold.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-navy-200">
          The page you are looking for does not exist or may have moved. Let’s get you back to somewhere
          warm — here are the places people usually need.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button to="/" size="lg">
            Back to home
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button to="/request" variant="light" size="lg">
            Request blankets
          </Button>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((link) => (
            <Button
              key={link.to}
              to={link.to}
              variant="ghost"
              className="h-auto flex-col items-start justify-start gap-1 whitespace-normal rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-left text-white backdrop-blur transition-colors hover:border-ice-400/40 hover:bg-white/10 hover:text-white"
            >
              <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold">
                {link.label}
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ice-300" aria-hidden="true" />
              </span>
              <span className="text-xs font-normal leading-relaxed text-navy-300">
                {link.description}
              </span>
            </Button>
          ))}
        </div>

        <p className="mt-10 text-xs text-navy-300">
          In an emergency, call{' '}
          <a href="tel:112" className="font-semibold text-white underline underline-offset-2">
            112
          </a>{' '}
          or{' '}
          <a href="tel:108" className="font-semibold text-white underline underline-offset-2">
            108
          </a>
          .
        </p>
      </div>
    </section>
  );
}
