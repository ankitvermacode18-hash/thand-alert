import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Logo from '../ui/Logo';
import { useServices } from '../../context/ServicesContext';

const PRODUCT_LINKS = [
  { to: '/dashboard', label: 'Cold Wave Dashboard' },
  { to: '/shelters', label: 'Night Shelter Finder' },
  { to: '/assistant', label: 'AI Safety Assistant' },
  { to: '/alerts', label: 'SMS Alert Subscription' },
];

const INVOLVED_LINKS = [
  { to: '/request', label: 'Request Blankets' },
  { to: '/donate', label: 'Donate Blankets' },
  { to: '/volunteer', label: 'Volunteer Dashboard' },
  { to: '/track', label: 'Track a Request' },
];

const AWS_STACK = [
  'AWS Amplify (frontend hosting)',
  'Amazon Bedrock (AI alerts)',
  'Amazon Polly (Hindi voice)',
  'Amazon DynamoDB (requests & donations)',
  'Amazon SNS (SMS alerts)',
  'AWS Lambda + API Gateway (API)',
  'Amazon Location Service (map tiles)',
];

export default function Footer() {
  const { health } = useServices();
  const year = new Date().getFullYear();

  let statusDot = 'bg-slate-500';
  let statusLabel = 'Checking backend status…';
  if (health) {
    if (health.storage === 'dynamodb') {
      statusDot = 'bg-emerald-400';
      statusLabel = `Connected to Amazon DynamoDB · ${health.awsMode} AWS mode`;
    } else {
      statusDot = 'bg-amber-400';
      statusLabel = `Pilot demo · local file database · ${health.awsMode} AWS mode`;
    }
  } else {
    statusLabel = 'Backend status unavailable';
  }

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-navy-200">
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-ice-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-300">
              AI-powered cold-wave assistance connecting people with warmth, shelter and hope — built
              Hindi-first for Prayagraj and beyond.
            </p>
            <div className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-navy-200">
              <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} aria-hidden="true" />
              {statusLabel}
            </div>
            {health ? (
              <p className="mt-3 max-w-sm text-[11.5px] leading-relaxed text-navy-400">
                AI: {health.services.bedrock}. Voice: {health.services.polly}. SMS:{' '}
                {health.services.sns}.
              </p>
            ) : null}
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-navy-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Get involved</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {INVOLVED_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-navy-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Built on AWS</h3>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              {AWS_STACK.map((item) => (
                <li key={item} className="flex items-start gap-2 text-navy-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ice-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11.5px] leading-relaxed text-navy-400">
              When live AWS services are not connected, clearly-labelled demo fallbacks are used.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-navy-400 md:flex-row md:items-center md:justify-between">
          <p>© {year} ThandAlert · Built for cold-wave response in India.</p>
          <p>
            Not an emergency service. In a life-threatening emergency, call{' '}
            <a href="tel:112" className="font-semibold text-ice-300 hover:text-white">
              112
            </a>
            .
          </p>
        </div>
        <p className="mt-3 max-w-4xl text-[11px] leading-relaxed text-navy-500">
          Pilot demonstration for Prayagraj: shelter records and seeded pilot activity are clearly
          labelled demo data. Weather risk levels are estimates and not official IMD warnings.
          ThandAlert provides general safety information, not medical advice.
        </p>
      </div>
    </footer>
  );
}
