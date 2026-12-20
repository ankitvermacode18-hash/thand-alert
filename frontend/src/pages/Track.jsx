import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  FlaskConical,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { FALLBACK_CITIES } from '../utils/constants';
import {
  REQUEST_STATUS_STEPS,
  STATUS_LABELS,
  STATUS_TONES,
  formatDateTime,
  pluralize,
  timeAgo,
} from '../utils/format';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import CopyButton from '../components/ui/CopyButton';
import ErrorState from '../components/ui/ErrorState';
import SectionHeading from '../components/ui/SectionHeading';
import Skeleton from '../components/ui/Skeleton';
import { controlClass } from '../components/ui/Field';

const ID_PATTERN = /^TA-[A-Z0-9]{6}$/;

function ResultSkeleton() {
  return (
    <Card className="p-6 sm:p-8" aria-hidden="true">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2.5 h-8 w-48" />
        </div>
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
      <div className="mt-8 space-y-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="mt-2 h-3.5 w-64 max-w-full" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="mt-8 h-28 w-full rounded-2xl" />
    </Card>
  );
}

function StatusTimeline({ request }) {
  const steps = REQUEST_STATUS_STEPS;
  const foundIndex = steps.findIndex((s) => s.id === request.status);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;
  const timeline = request.timeline || [];

  return (
    <ol>
      {steps.map((step, idx) => {
        const entry = [...timeline].reverse().find((t) => t.status === step.id);
        const done = idx < currentIndex;
        const current = idx === currentIndex;
        const last = idx === steps.length - 1;
        return (
          <li key={step.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!last ? (
              <span
                className={`absolute left-[17px] top-10 h-[calc(100%-32px)] w-0.5 rounded-full ${
                  done ? 'bg-emerald-400' : 'bg-slate-200'
                }`}
                aria-hidden="true"
              />
            ) : null}
            <span
              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm ${
                done
                  ? 'bg-emerald-500 text-white'
                  : current
                    ? 'bg-gradient-to-br from-blue-600 to-ice-500 text-white ring-4 ring-ice-100'
                    : 'border border-slate-200 bg-white text-slate-400'
              }`}
              aria-hidden="true"
            >
              {done ? <Check className="h-4 w-4" /> : idx + 1}
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <p
                  className={`text-sm font-bold ${
                    current ? 'text-navy-950' : done ? 'text-navy-900' : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </p>
                {current ? (
                  <Badge tone={STATUS_TONES[request.status] || 'slate'} dot pulse>
                    Current status
                  </Badge>
                ) : null}
              </div>
              <p
                className={`mt-1 text-[13px] leading-relaxed ${
                  done || current ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                {entry?.note || step.description}
              </p>
              {entry?.at ? (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {formatDateTime(entry.at)}
                </p>
              ) : current ? (
                <p className="mt-1.5 text-xs text-slate-500">
                  Last updated {timeAgo(request.updatedAt)}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function Track() {
  useDocumentTitle('Track a Blanket Request');
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const normalizedParam = (paramId || '').trim().toUpperCase();
  const [query, setQuery] = useState(normalizedParam);
  const [activeId, setActiveId] = useState(normalizedParam);
  const [inlineError, setInlineError] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);

  const { data: cityData } = useFetch(() => api.cities(), []);
  const cities = cityData?.cities?.length ? cityData.cities : FALLBACK_CITIES;

  useEffect(() => {
    setQuery(normalizedParam);
    setActiveId(normalizedParam);
    setInlineError('');
  }, [normalizedParam]);

  const { data, loading, error, refresh } = useFetch(
    () => (activeId ? api.trackRequest(activeId) : Promise.resolve(null)),
    [activeId],
    { immediate: Boolean(activeId) }
  );

  const request = data?.request || null;

  const cityName = useMemo(() => {
    if (!request) return '';
    const match = cities.find((c) => c.key === request.city);
    return match ? match.name : request.city;
  }, [cities, request]);

  const goToId = (id) => {
    setInlineError('');
    setQuery(id);
    setActiveId(id);
    navigate(`/track/${encodeURIComponent(id)}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) {
      setInlineError('Enter the tracking ID you received when you submitted your request.');
      document.getElementById('tracking-id')?.focus();
      return;
    }
    if (!ID_PATTERN.test(cleaned)) {
      setInlineError('Tracking IDs look like TA-XXXXXX (for example TA-7K2M9Q). Check the ID and try again.');
      document.getElementById('tracking-id')?.focus();
      return;
    }
    goToId(cleaned);
  };

  const handleReset = () => {
    setQuery('');
    setInlineError('');
    setActiveId('');
    navigate('/track');
    requestAnimationFrame(() => document.getElementById('tracking-id')?.focus());
  };

  const handleTryDemo = async () => {
    setDemoLoading(true);
    try {
      const overview = await api.volunteerOverview();
      const demoRequest = (overview.requests || []).find((r) => r.demo);
      if (!demoRequest) {
        toast({
          title: 'No demo request available',
          description: 'Seeded pilot data appears to be disabled on this server. Submit a request to get a real tracking ID.',
          tone: 'warning',
        });
        return;
      }
      goToId(demoRequest.id);
    } catch (err) {
      toast({
        title: 'Could not load a demo tracking ID',
        description: err?.message || 'Please try again.',
        tone: 'error',
      });
    } finally {
      setDemoLoading(false);
    }
  };

  const notFound = error && error.status === 404;

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-gradient-to-b from-ice-50/70 via-white to-white">
        <div className="mx-auto max-w-3xl px-4 pb-8 pt-10 text-center sm:px-6 lg:pt-14">
          <SectionHeading
            align="center"
            eyebrow="Track a request"
            title="Track your blanket request."
            description="Enter the tracking ID you received after submitting a request to see its latest status. No sign-in is required."
          />
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-10">
        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="tracking-id" className="block text-sm font-semibold text-navy-900">
              Tracking ID
            </label>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="tracking-id"
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value.toUpperCase());
                    if (inlineError) setInlineError('');
                  }}
                  placeholder="TA-XXXXXX"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck="false"
                  maxLength={9}
                  aria-invalid={inlineError ? 'true' : undefined}
                  aria-describedby={inlineError ? 'tracking-id-error' : 'tracking-id-hint'}
                  className={`${controlClass(Boolean(inlineError))} pl-10 font-mono text-[15px] font-semibold uppercase tracking-wider placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400`}
                />
              </div>
              <Button type="submit" size="md" loading={loading && Boolean(activeId)} className="shrink-0">
                <Search className="h-4 w-4" aria-hidden="true" />
                Track request
              </Button>
            </div>
            {inlineError ? (
              <p
                id="tracking-id-error"
                role="alert"
                className="mt-2 text-xs font-medium text-red-600"
              >
                {inlineError}
              </p>
            ) : (
              <p id="tracking-id-hint" className="mt-2 text-xs text-slate-500">
                You received this ID (format <span className="font-mono font-semibold">TA-XXXXXX</span>) when
                your request was submitted.
              </p>
            )}
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>Just exploring?</span>
            <button
              type="button"
              onClick={handleTryDemo}
              disabled={demoLoading}
              className="inline-flex items-center gap-1.5 rounded-lg font-semibold text-ice-700 underline-offset-2 transition-colors hover:text-ice-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 disabled:opacity-60"
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              {demoLoading ? 'Finding a demo ID…' : 'Try a seeded demo request'}
            </button>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
              •
            </span>
            <Link
              to="/request"
              className="font-semibold text-ice-700 underline-offset-2 transition-colors hover:text-ice-800 hover:underline"
            >
              Submit a new request
            </Link>
          </div>
        </Card>

        <div className="mt-6" aria-live="polite">
          {!activeId ? (
            <Card className="border-dashed bg-slate-50/60 p-6 text-center sm:p-8">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-ice-700 shadow-sm ring-1 ring-slate-200">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-navy-950">
                Enter your tracking ID to see progress
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
                Your tracking page shows the current status — pending, approved or fulfilled — along with
                the masked details you submitted.
              </p>
            </Card>
          ) : loading ? (
            <ResultSkeleton />
          ) : notFound ? (
            <Card className="p-6 text-center sm:p-8">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                <SearchX className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-navy-950">No request found with that ID</h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
                Double-check the tracking ID for typos — it starts with <span className="font-mono font-semibold">TA-</span>{' '}
                followed by 6 letters or numbers. IDs are not case-sensitive.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button variant="secondary" size="sm" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try another ID
                </Button>
                <Button variant="ghost" size="sm" onClick={handleTryDemo} loading={demoLoading}>
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  Try a demo ID
                </Button>
              </div>
            </Card>
          ) : error ? (
            <ErrorState
              title="Could not load this request"
              message={error.message}
              onRetry={refresh}
            />
          ) : request ? (
            <Card className="overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-700 via-ice-500 to-emerald-500" aria-hidden="true" />
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-ice-700">
                      Tracking ID
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-2xl font-extrabold tracking-wide text-navy-950 sm:text-3xl">
                        {request.id}
                      </h2>
                      <CopyButton value={request.id} label="Copy ID" toastTitle="Tracking ID copied" />
                    </div>
                  </div>
                  <Badge
                    tone={STATUS_TONES[request.status] || 'slate'}
                    dot
                    pulse={request.status !== 'fulfilled'}
                    className="px-3 py-1.5 text-xs"
                  >
                    {STATUS_LABELS[request.status] || request.status}
                  </Badge>
                </div>

                {request.demo ? (
                  <Alert tone="demo" title="Seeded demonstration request" className="mt-5">
                    This record is part of the pilot’s seeded demo data. It does not belong to a real
                    person and its details are illustrative.
                  </Alert>
                ) : null}

                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <h3 className="text-sm font-bold text-navy-950">Request progress</h3>
                  <div className="mt-5">
                    <StatusTimeline request={request} />
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-bold text-navy-950">Request details</h3>
                  <dl className="mt-3 grid gap-x-6 gap-y-4 rounded-2xl border border-slate-200 p-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Name (masked)</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{request.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Contact (masked)</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{request.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">City</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{cityName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Blankets requested</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {pluralize(request.blankets, 'blanket')}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-slate-500">Area or address</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{request.area}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Requested on</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {formatDateTime(request.createdAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Last updated</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {formatDateTime(request.updatedAt)}
                      </dd>
                    </div>
                    {request.notes ? (
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-medium text-slate-500">Additional information</dt>
                        <dd className="mt-0.5 whitespace-pre-line font-medium text-navy-900">
                          {request.notes}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  {request.status !== 'fulfilled' ? (
                    <Button to="/volunteer" variant="secondary" size="md">
                      Open Volunteer Dashboard
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button to="/donate" size="md">
                      Donate blankets for others
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                  <Button variant="ghost" size="md" onClick={handleReset}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Track another request
                  </Button>
                </div>

                <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>
                    Names and phone numbers are masked for privacy. Keep your tracking ID private — anyone
                    who knows it can view this status page. Volunteers update the status from the
                    Volunteer Dashboard.
                  </span>
                </p>
              </div>
            </Card>
          ) : null}
        </div>

        <div className="mt-6">
          <Alert tone="warning" title="Urgent situation?">
            ThandAlert is a volunteer coordination pilot, not an emergency service. For immediate danger
            or medical emergencies call{' '}
            <a href="tel:112" className="font-semibold underline underline-offset-2">
              112
            </a>{' '}
            (national emergency helpline) or{' '}
            <a href="tel:108" className="font-semibold underline underline-offset-2">
              108
            </a>{' '}
            (ambulance).
          </Alert>
        </div>
      </div>
    </div>
  );
}
