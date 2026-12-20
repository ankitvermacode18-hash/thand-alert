import { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  Clock,
  HeartPulse,
  MapPin,
  PhoneCall,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatNumber, pluralize, timeAgo } from '../utils/format';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import SectionHeading from '../components/ui/SectionHeading';
import Skeleton from '../components/ui/Skeleton';
import { controlClass } from '../components/ui/Field';
import ShelterCard from '../components/shelters/ShelterCard';
import ShelterMap from '../components/shelters/ShelterMap';

function FilterToggle({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 ${
        active
          ? 'border-ice-300 bg-ice-50 text-ice-800 shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-ice-200 hover:text-navy-900'
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {children}
    </button>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-4 w-5/6" />
          <Skeleton className="mt-2 h-4 w-1/2" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-2 w-full rounded-full" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-9 w-36 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Shelters() {
  useDocumentTitle('Night Shelter Finder');

  const { data, loading, error, refresh } = useFetch(() => api.shelters(), []);
  const [search, setSearch] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const shelters = data?.shelters || [];
  const summary = data?.summary || null;
  const meta = data?.meta || null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shelters.filter((s) => {
      if (availableOnly && s.availableBeds <= 0) return false;
      if (openOnly && !s.isOpenNow) return false;
      if (!q) return true;
      return [s.name, s.area, s.address, ...(s.facilities || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [shelters, search, availableOnly, openOnly]);

  const filtersActive = Boolean(search.trim()) || availableOnly || openOnly;

  const clearFilters = () => {
    setSearch('');
    setAvailableOnly(false);
    setOpenOnly(false);
  };

  useEffect(() => {
    if (selectedId && !filtered.some((s) => s.id === selectedId)) {
      setSelectedId(null);
    }
  }, [filtered, selectedId]);

  const handleShowOnMap = (id) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.setTimeout(() => {
        const el = document.getElementById('shelter-map');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  };

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-gradient-to-b from-ice-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Night shelter finder"
              title="Find warmth nearby in Prayagraj."
              description="Search clearly-labelled demonstration night shelters, check bed availability and get directions. Every record on this page is a demo entry — not a verified operational shelter."
            />
            {summary ? (
              <div className="flex flex-wrap gap-2 lg:justify-end">
                <Badge tone="slate" icon={MapPin}>
                  {pluralize(summary.total, 'demo shelter')}
                </Badge>
                <Badge tone="cyan" dot>
                  {formatNumber(summary.availableBeds)} beds free (demo)
                </Badge>
                <Badge tone="emerald" dot>
                  {pluralize(summary.withBeds, 'shelter')} with beds
                </Badge>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Alert tone="demo" title="Demonstration records only — not verified operational shelters">
          <p>{meta?.disclaimer || 'All shelter records are demonstration data for Prayagraj with illustrative names, contacts, bed counts and schedules. Confirm with local authorities before travelling.'}</p>
          <p className="mt-1.5 font-medium">{meta?.contactNote || 'Demo contact numbers are not monitored and will not connect to a real shelter.'}</p>
        </Alert>

        <Card className="mt-5 p-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <label htmlFor="shelter-search" className="sr-only">
                Search shelters by name, area or facility
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="shelter-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by area, shelter name or facility (e.g. Naini, women, medical)"
                autoComplete="off"
                className={`${controlClass(false)} pl-10`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <FilterToggle
                active={availableOnly}
                onClick={() => setAvailableOnly((v) => !v)}
                icon={BedDouble}
              >
                Beds available
              </FilterToggle>
              <FilterToggle active={openOnly} onClick={() => setOpenOnly((v) => !v)} icon={Clock}>
                Open now
              </FilterToggle>
              {filtersActive ? (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4" aria-hidden="true" />
                  Clear
                </Button>
              ) : null}
            </div>
          </div>
        </Card>

        {error ? (
          <ErrorState
            className="mt-6"
            title="Could not load the shelter list"
            message={error.message}
            onRetry={refresh}
          />
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900" aria-live="polite">
                  {loading
                    ? 'Loading demonstration shelters…'
                    : filtersActive
                      ? `${filtered.length} of ${shelters.length} demo shelters`
                      : `${shelters.length} demo shelters`}
                </p>
                {!loading ? (
                  <span className="text-xs text-slate-500">Tap a card or pin to highlight</span>
                ) : null}
              </div>

              {loading ? (
                <ListSkeleton />
              ) : filtered.length === 0 ? (
                <EmptyState
                  icon={SearchX}
                  title="No demo shelters match your filters"
                  description="Try a different area or facility name, or clear the availability filters to see all demonstration shelters."
                  action={
                    <Button variant="secondary" size="sm" onClick={clearFilters}>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {filtered.map((shelter) => (
                    <ShelterCard
                      key={shelter.id}
                      shelter={shelter}
                      selected={shelter.id === selectedId}
                      onSelect={setSelectedId}
                      onShowOnMap={handleShowOnMap}
                    />
                  ))}
                  <p className="px-1 text-xs leading-relaxed text-slate-500">
                    Demo schedules are based on a fixed sample timetable and are refreshed each time this
                    page loads. Last loaded {timeAgo(data?.generatedAt)}.
                  </p>
                </div>
              )}
            </div>

            <div id="shelter-map" className="order-1 scroll-mt-24 lg:order-2 lg:col-span-7">
              <Card className="overflow-hidden lg:sticky lg:top-24">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ice-50 text-ice-700">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy-950">Prayagraj shelter map</p>
                      <p className="truncate text-[11px] text-slate-500">
                        Demo locations for illustration only
                      </p>
                    </div>
                  </div>
                  {!loading ? (
                    <Badge tone="amber" className="shrink-0">
                      {filtered.length} shown
                    </Badge>
                  ) : null}
                </div>
                <div className="h-[330px] sm:h-[400px] lg:h-[580px]">
                  {loading ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-50">
                      <MapPin className="h-7 w-7 animate-pulse text-slate-300" aria-hidden="true" />
                      <Skeleton className="h-4 w-40" />
                      <p className="text-xs text-slate-400">Loading demonstration map…</p>
                    </div>
                  ) : (
                    <ShelterMap shelters={filtered} selectedId={selectedId} onSelect={setSelectedId} />
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Card className="flex flex-col justify-between gap-4 border-ice-100 bg-gradient-to-br from-ice-50/80 via-white to-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ice-600 text-white shadow-sm">
                <BedDouble className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-navy-950">No free bed nearby?</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Request warm blankets for yourself, a neighbour or someone sleeping rough.
                </p>
              </div>
            </div>
            <Button to="/request" size="sm" className="shrink-0">
              Request blankets
            </Button>
          </Card>

          <Card className="flex flex-col justify-between gap-4 border-amber-200/70 bg-amber-50/50 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ember-600 text-white shadow-sm">
                <HeartPulse className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-navy-950">In an emergency?</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Call 112 for the national emergency helpline or 108 for an ambulance. This page is not
                  monitored for emergencies.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button href="tel:112" variant="danger" size="sm">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                112
              </Button>
              <Button href="tel:108" variant="secondary" size="sm">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                108
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
