import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BellRing,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Clock,
  HandHeart,
  HeartHandshake,
  ListChecks,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { FALLBACK_CITIES } from '../utils/constants';
import {
  STATUS_LABELS,
  STATUS_TONES,
  formatDateTime,
  formatNumber,
  pluralize,
  timeAgo,
} from '../utils/format';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import SectionHeading from '../components/ui/SectionHeading';
import Skeleton from '../components/ui/Skeleton';
import StatCard from '../components/ui/StatCard';

const REQUEST_STATUS_KEYS = ['pending', 'approved', 'fulfilled'];
const DONATION_STATUS_KEYS = ['pledged', 'collected', 'distributed'];

const REQUEST_ACTIONS = {
  pending: { next: 'approved', label: 'Approve request', icon: CheckCircle2, variant: 'primary' },
  approved: { next: 'fulfilled', label: 'Mark fulfilled', icon: PackageCheck, variant: 'navy' },
};

const DONATION_ACTIONS = {
  pledged: { next: 'collected', label: 'Mark collected', icon: PackageCheck, variant: 'primary' },
  collected: { next: 'distributed', label: 'Mark distributed', icon: HeartHandshake, variant: 'navy' },
};

const ACTIVITY_META = {
  request_created: { icon: ClipboardList, tone: 'bg-amber-50 text-amber-700' },
  request_approved: { icon: CheckCircle2, tone: 'bg-blue-50 text-blue-700' },
  request_fulfilled: { icon: PackageCheck, tone: 'bg-emerald-50 text-emerald-700' },
  donation_created: { icon: HandHeart, tone: 'bg-ember-50 text-ember-700' },
  donation_collected: { icon: PackageCheck, tone: 'bg-blue-50 text-blue-700' },
  donation_distributed: { icon: HeartHandshake, tone: 'bg-emerald-50 text-emerald-700' },
};

function prettyPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12) return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  return phone || '';
}

function InitialSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[118px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="mt-6 h-12 w-full max-w-md rounded-xl" />
      <div className="mt-5 space-y-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function FilterPills({ options, value, onChange, label }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 ${
              active
                ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-ice-200 hover:text-navy-900'
            }`}
          >
            {opt.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {opt.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function RequestItem({ request, cityLabel, updating, onUpdate }) {
  const action = REQUEST_ACTIONS[request.status];
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-shadow hover:shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-500">{request.id}</span>
          <Badge tone={STATUS_TONES[request.status] || 'slate'} dot pulse={request.status !== 'fulfilled'}>
            {STATUS_LABELS[request.status] || request.status}
          </Badge>
          {request.demo ? (
            <Badge tone="amber">Demo record</Badge>
          ) : (
            <Badge tone="emerald" dot>
              New request
            </Badge>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {timeAgo(request.createdAt)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold text-navy-950">
            {request.name}
            <span className="mx-1.5 font-normal text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-ember-700">{pluralize(request.blankets, 'blanket')}</span>
          </h3>
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-relaxed text-slate-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {request.area}
              {cityLabel ? <span className="text-slate-400"> · {cityLabel}</span> : null}
            </span>
          </p>
          {request.notes ? (
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
              <span className="font-semibold text-navy-800">Note:</span> {request.notes}
            </p>
          ) : null}
        </div>
        <Button href={`tel:${request.phone}`} variant="secondary" size="sm" className="shrink-0">
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          {prettyPhone(request.phone)}
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          Updated {formatDateTime(request.updatedAt)}
        </p>
        {action ? (
          <Button
            size="sm"
            variant={action.variant}
            loading={updating === `request:${request.id}`}
            loadingText="Updating…"
            onClick={() => onUpdate('request', request.id, action.next)}
          >
            <action.icon className="h-4 w-4" aria-hidden="true" />
            {action.label}
          </Button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Completed — blankets delivered
          </span>
        )}
      </div>
    </article>
  );
}

function DonationItem({ donation, cityLabel, updating, onUpdate }) {
  const action = DONATION_ACTIONS[donation.status];
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-shadow hover:shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-500">{donation.id}</span>
          <Badge
            tone={STATUS_TONES[donation.status] || 'slate'}
            dot
            pulse={donation.status !== 'distributed'}
          >
            {STATUS_LABELS[donation.status] || donation.status}
          </Badge>
          {donation.demo ? (
            <Badge tone="amber">Demo record</Badge>
          ) : (
            <Badge tone="emerald" dot>
              New pledge
            </Badge>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {timeAgo(donation.createdAt)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold text-navy-950">
            {donation.donorName}
            <span className="mx-1.5 font-normal text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-ice-700">{pluralize(donation.blankets, 'blanket')}</span>
          </h3>
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-relaxed text-slate-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {donation.area}
              {cityLabel ? <span className="text-slate-400"> · {cityLabel}</span> : null}
            </span>
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-600">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="font-semibold text-navy-800">Pickup:</span> {donation.pickupWindow}
          </p>
          {donation.notes ? (
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
              <span className="font-semibold text-navy-800">Note:</span> {donation.notes}
            </p>
          ) : null}
        </div>
        <Button href={`tel:${donation.phone}`} variant="secondary" size="sm" className="shrink-0">
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          {prettyPhone(donation.phone)}
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">Updated {formatDateTime(donation.updatedAt)}</p>
        {action ? (
          <Button
            size="sm"
            variant={action.variant}
            loading={updating === `donation:${donation.id}`}
            loadingText="Updating…"
            onClick={() => onUpdate('donation', donation.id, action.next)}
          >
            <action.icon className="h-4 w-4" aria-hidden="true" />
            {action.label}
          </Button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Distributed — warmth delivered
          </span>
        )}
      </div>
    </article>
  );
}

export default function Volunteer() {
  useDocumentTitle('Volunteer Dashboard');
  const { toast } = useToast();

  const { data: cityData } = useFetch(() => api.cities(), []);
  const cities = cityData?.cities?.length ? cityData.cities : FALLBACK_CITIES;
  const cityMap = useMemo(
    () => Object.fromEntries(cities.map((c) => [c.key, c.name])),
    [cities]
  );

  const { data, loading, error, refresh } = useFetch(() => api.volunteerOverview(), []);
  const [tab, setTab] = useState('requests');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  const requests = useMemo(() => data?.requests || [], [data]);
  const donations = useMemo(() => data?.donations || [], [data]);
  const activities = useMemo(() => data?.activities || [], [data]);
  const counts = data?.counts;

  const filteredRequests = useMemo(
    () => requests.filter((r) => statusFilter === 'all' || r.status === statusFilter),
    [requests, statusFilter]
  );
  const filteredDonations = useMemo(
    () => donations.filter((d) => statusFilter === 'all' || d.status === statusFilter),
    [donations, statusFilter]
  );

  const handleTab = (next) => {
    setTab(next);
    setStatusFilter('all');
  };

  const handleUpdate = async (kind, id, nextStatus) => {
    const key = `${kind}:${id}`;
    setUpdating(key);
    try {
      if (kind === 'request') await api.updateRequestStatus(id, nextStatus);
      else await api.updateDonationStatus(id, nextStatus);
      toast({
        title: kind === 'request' ? 'Request updated' : 'Donation updated',
        description: `Marked as “${STATUS_LABELS[nextStatus] || nextStatus}”.`,
        tone: 'success',
      });
      refresh();
    } catch (err) {
      toast({
        title: 'Could not update status',
        description: err?.message || 'Please refresh the overview and try again.',
        tone: 'error',
      });
      if (err?.status === 400 || err?.status === 404) refresh();
    } finally {
      setUpdating(null);
    }
  };

  const requestFilters = useMemo(
    () => [
      { id: 'all', label: 'All', count: counts?.requests.total ?? requests.length },
      ...REQUEST_STATUS_KEYS.map((key) => ({
        id: key,
        label: STATUS_LABELS[key],
        count: (counts?.requests?.[key] ?? requests.filter((r) => r.status === key).length) || 0,
      })),
    ],
    [counts, requests]
  );

  const donationFilters = useMemo(
    () => [
      { id: 'all', label: 'All', count: counts?.donations.total ?? donations.length },
      ...DONATION_STATUS_KEYS.map((key) => ({
        id: key,
        label: STATUS_LABELS[key],
        count: (counts?.donations?.[key] ?? donations.filter((d) => d.status === key).length) || 0,
      })),
    ],
    [counts, donations]
  );

  const tabs = useMemo(
    () => [
      { id: 'requests', label: 'Requests', icon: ClipboardList, count: counts?.requests.total ?? 0 },
      { id: 'donations', label: 'Donations', icon: HandHeart, count: counts?.donations.total ?? 0 },
      { id: 'activity', label: 'Activity', icon: Activity, count: activities.length },
    ],
    [counts, activities.length]
  );

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-gradient-to-b from-ice-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
          <SectionHeading
            eyebrow="Volunteer dashboard"
            title="Coordinate warmth on the ground."
            description="Review blanket requests, manage donation pickups and follow the latest activity. This pilot coordination view lets anyone try the workflow — see the note below before using it with real data."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading && !data ? (
          <InitialSkeleton />
        ) : error && !data ? (
          <ErrorState
            title="Could not load the volunteer overview"
            message={error.message}
            onRetry={refresh}
          />
        ) : data ? (
          <>
            <Alert tone="warning" title="Pilot coordination view — no sign-in required">
              <p>
                {data.pilot?.note ||
                  'This coordination view has no authentication in the pilot. Add Amazon Cognito authentication before production deployment.'}
              </p>
              <p className="mt-1.5">
                Full contact numbers are shown here so volunteers can coordinate delivery. Do not share
                them, and add sign-in with role-based access before deploying publicly.
              </p>
            </Alert>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={ClipboardList}
                tone="amber"
                label="Requests awaiting action"
                value={formatNumber(counts.requests.pending + counts.requests.approved)}
                sub={`${formatNumber(counts.requests.pending)} pending · ${formatNumber(counts.requests.approved)} approved · ${formatNumber(counts.requests.blanketsPending)} blankets to deliver`}
              />
              <StatCard
                icon={HandHeart}
                tone="orange"
                label="Blankets pledged or collected"
                value={formatNumber(counts.donations.blanketsAvailable)}
                sub={`${pluralize(counts.donations.pledged, 'pledge')} awaiting pickup · ${counts.donations.collected} collected`}
              />
              <StatCard
                icon={PackageCheck}
                tone="emerald"
                label="Blankets distributed"
                value={formatNumber(counts.donations.blanketsDistributed)}
                sub={`${pluralize(counts.requests.fulfilled, 'request')} fulfilled so far`}
              />
              <StatCard
                icon={BellRing}
                tone="blue"
                label="Active SMS subscribers"
                value={formatNumber(counts.alerts.activeSubscribers)}
                sub={`${counts.alerts.pendingConfirmations} awaiting confirmation (demo + live)`}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-600 shadow-soft">
              <BedDouble className="h-4 w-4 shrink-0 text-ice-600" aria-hidden="true" />
              <span className="font-semibold text-navy-900">Demo shelter snapshot:</span>
              <span>
                {formatNumber(counts.shelters.availableBeds)} of {formatNumber(counts.shelters.totalBeds)}{' '}
                beds free across {pluralize(counts.shelters.total, 'demo shelter')} (
                {counts.shelters.openNow} open now).
              </span>
              <Link
                to="/shelters"
                className="font-semibold text-ice-700 underline-offset-2 hover:underline"
              >
                View shelter finder
              </Link>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                className="inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 shadow-soft sm:w-auto"
                role="group"
                aria-label="Volunteer sections"
              >
                {tabs.map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleTab(t.id)}
                      aria-pressed={active}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 sm:flex-none ${
                        active
                          ? 'bg-navy-900 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                      }`}
                    >
                      <t.icon className="h-4 w-4" aria-hidden="true" />
                      {t.label}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                          active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {t.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500" aria-live="polite">
                  Updated {timeAgo(data.generatedAt)}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={refresh}
                  loading={loading}
                  loadingText="Refreshing…"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Refresh
                </Button>
              </div>
            </div>

            <div className="mt-5">
              {tab === 'requests' ? (
                <section aria-label="Blanket requests">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <FilterPills
                      options={requestFilters}
                      value={statusFilter}
                      onChange={setStatusFilter}
                      label="Filter requests by status"
                    />
                    <p className="text-xs text-slate-500">
                      Showing {filteredRequests.length} of {requests.length} requests
                    </p>
                  </div>

                  {filteredRequests.length === 0 ? (
                    <EmptyState
                      icon={ClipboardList}
                      title={requests.length === 0 ? 'No blanket requests yet' : 'No requests in this status'}
                      description={
                        requests.length === 0
                          ? 'Requests submitted through the Request Blankets page will appear here for volunteers to review.'
                          : 'Try a different status filter to see the other requests.'
                      }
                      action={
                        requests.length === 0 ? (
                          <Button to="/request" variant="secondary" size="sm">
                            Open the request form
                          </Button>
                        ) : (
                          <Button variant="secondary" size="sm" onClick={() => setStatusFilter('all')}>
                            Show all requests
                          </Button>
                        )
                      }
                    />
                  ) : (
                    <div className="space-y-4">
                      {filteredRequests.map((r) => (
                        <RequestItem
                          key={r.id}
                          request={r}
                          cityLabel={cityMap[r.city] || r.city}
                          updating={updating}
                          onUpdate={handleUpdate}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : null}

              {tab === 'donations' ? (
                <section aria-label="Blanket donations">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <FilterPills
                      options={donationFilters}
                      value={statusFilter}
                      onChange={setStatusFilter}
                      label="Filter donations by status"
                    />
                    <p className="text-xs text-slate-500">
                      Showing {filteredDonations.length} of {donations.length} donations
                    </p>
                  </div>

                  {filteredDonations.length === 0 ? (
                    <EmptyState
                      icon={HandHeart}
                      title={donations.length === 0 ? 'No blanket donations yet' : 'No donations in this status'}
                      description={
                        donations.length === 0
                          ? 'Pledges made through the Donate Blankets page will appear here so volunteers can arrange pickup.'
                          : 'Try a different status filter to see the other donations.'
                      }
                      action={
                        donations.length === 0 ? (
                          <Button to="/donate" variant="secondary" size="sm">
                            Open the donation form
                          </Button>
                        ) : (
                          <Button variant="secondary" size="sm" onClick={() => setStatusFilter('all')}>
                            Show all donations
                          </Button>
                        )
                      }
                    />
                  ) : (
                    <div className="space-y-4">
                      {filteredDonations.map((d) => (
                        <DonationItem
                          key={d.id}
                          donation={d}
                          cityLabel={cityMap[d.city] || d.city}
                          updating={updating}
                          onUpdate={handleUpdate}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : null}

              {tab === 'activity' ? (
                <section aria-label="Recent activity">
                  <Card className="overflow-hidden">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-50 text-ice-700">
                          <Activity className="h-[18px] w-[18px]" aria-hidden="true" />
                        </span>
                        <div>
                          <h2 className="text-base font-bold text-navy-950">Latest activity</h2>
                          <p className="text-xs text-slate-500">
                            Newest first · latest {activities.length} events
                          </p>
                        </div>
                      </div>
                      <Badge tone="amber">Seeded demo events tagged</Badge>
                    </div>

                    {activities.length === 0 ? (
                      <div className="p-5">
                        <EmptyState
                          icon={Activity}
                          title="No activity yet"
                          description="Actions on requests and donations will appear here as soon as they happen."
                        />
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {activities.map((a) => {
                          const meta = ACTIVITY_META[a.type] || {
                            icon: ListChecks,
                            tone: 'bg-slate-100 text-slate-600',
                          };
                          const Icon = meta.icon;
                          return (
                            <li key={a.id || `${a.type}-${a.at}`} className="flex items-start gap-3.5 px-5 py-4">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                                  <p className="text-sm font-medium leading-relaxed text-navy-950">
                                    {a.message}
                                  </p>
                                  {a.demo ? (
                                    <Badge tone="amber" className="shrink-0">
                                      Demo record
                                    </Badge>
                                  ) : (
                                    <Badge tone="emerald" dot className="shrink-0">
                                      Live
                                    </Badge>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                  {timeAgo(a.at)} · {formatDateTime(a.at)}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </Card>
                </section>
              ) : null}
            </div>

            <div className="mt-8">
              <Alert tone="info" icon={ShieldAlert}>
                Requests move <span className="font-semibold">Pending → Approved → Fulfilled</span> and
                donations move <span className="font-semibold">Pledged → Collected → Distributed</span>.
                Status changes are permanent, so only tap an action once the step is actually complete.
              </Alert>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
