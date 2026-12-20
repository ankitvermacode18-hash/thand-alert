import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Cloud,
  Droplets,
  HandHeart,
  Home as HomeIcon,
  Info,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Wind,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  formatDateTime,
  formatHour,
  formatNumber,
  formatTemperature,
  formatTempPrecise,
  timeAgo,
} from '../utils/format';
import { FALLBACK_CITIES } from '../utils/constants';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import RiskPill, { RISK_TONES } from '../components/ui/RiskPill';
import { Select } from '../components/ui/Field';
import WeatherIcon from '../components/dashboard/WeatherIcon';
import Sparkline from '../components/dashboard/Sparkline';
import RiskGauge from '../components/dashboard/RiskGauge';

const LEVELS = [
  { id: 'low', label: 'Low', bar: 'bg-emerald-500' },
  { id: 'moderate', label: 'Moderate', bar: 'bg-amber-500' },
  { id: 'high', label: 'High', bar: 'bg-ember-500' },
  { id: 'severe', label: 'Severe', bar: 'bg-red-500' },
];

const RISK_CARD_BG = {
  low: 'from-emerald-50/90 via-white to-white',
  moderate: 'from-amber-50/90 via-white to-white',
  high: 'from-ember-50/90 via-white to-white',
  severe: 'from-red-50/90 via-white to-white',
};

const RISK_TEXT = {
  low: 'text-emerald-700',
  moderate: 'text-amber-700',
  high: 'text-ember-700',
  severe: 'text-red-700',
};

function DashboardSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-12" aria-hidden="true">
      <Skeleton className="h-[320px] rounded-2xl lg:col-span-5" />
      <Skeleton className="h-[320px] rounded-2xl lg:col-span-4" />
      <Skeleton className="h-[320px] rounded-2xl lg:col-span-3" />
      <Skeleton className="h-[240px] rounded-2xl lg:col-span-7" />
      <Skeleton className="h-[240px] rounded-2xl lg:col-span-5" />
      <Skeleton className="h-[220px] rounded-2xl lg:col-span-7" />
      <Skeleton className="h-[220px] rounded-2xl lg:col-span-5" />
    </div>
  );
}

function QuickStat({ icon: Icon, tone, label, value, sub }) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-ember-50 text-ember-600',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 font-display text-lg font-extrabold leading-none text-navy-950">
          {value}
        </p>
        {sub ? <p className="mt-1 text-[11px] leading-snug text-slate-500">{sub}</p> : null}
      </div>
    </div>
  );
}

export default function Dashboard() {
  useDocumentTitle('Cold Wave Dashboard');

  const [searchParams, setSearchParams] = useSearchParams();
  const { data: cityData } = useFetch(() => api.cities(), []);
  const cities = cityData?.cities?.length ? cityData.cities : FALLBACK_CITIES;

  const requestedCity = searchParams.get('city') || 'prayagraj';
  const city = cities.some((c) => c.key === requestedCity) ? requestedCity : 'prayagraj';

  const { data, loading, error, refresh } = useFetch(() => api.dashboard(city), [city]);
  const { data: shelterData, loading: sheltersLoading } = useFetch(() => api.shelters(), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [refresh]);

  const topShelters = useMemo(() => {
    const list = shelterData?.shelters || [];
    return [...list].sort((a, b) => b.availableBeds - a.availableBeds).slice(0, 3);
  }, [shelterData]);

  const handleCityChange = (nextCity) => {
    if (nextCity === city) return;
    setSearchParams({ city: nextCity }, { replace: true });
  };

  const weather = data?.weather;
  const risk = data?.risk;
  const stats = data?.stats;

  const trend = useMemo(() => {
    const hourly = weather?.hourly || [];
    const temps = hourly.map((h) => Number(h.temp)).filter(Number.isFinite);
    if (temps.length < 2) return null;
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const delta = temps[temps.length - 1] - temps[0];
    let summary = 'Temperatures should stay fairly steady over the next 12 hours.';
    if (delta <= -1) summary = 'Temperatures are expected to fall further tonight — prepare warm layers early.';
    else if (delta >= 1) summary = 'A slow warming trend is expected over the next 12 hours.';
    return { min, max, delta, summary, hourly };
  }, [weather]);

  return (
    <div className="container-page py-10 sm:py-12 lg:py-14">
      {/* Header */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ice-700">
            Cold wave dashboard
          </p>
          <h1 className="mt-2.5 text-3xl font-extrabold text-navy-950 sm:text-4xl">
            {data?.city?.name || 'Your city'}, at a glance.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            Current conditions, cold-wave risk and practical safety steps — refreshed from the
            ThandAlert backend.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2.5">
          <div className="w-full min-w-[190px] sm:w-56">
            <label htmlFor="city-select" className="mb-1.5 block text-xs font-semibold text-slate-500">
              City
            </label>
            <Select
              id="city-select"
              value={city}
              onChange={(e) => handleCityChange(e.target.value)}
              aria-label="Select city"
            >
              {cities.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name}, {c.state}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="secondary"
            onClick={refresh}
            aria-label="Refresh dashboard data"
            className="h-[42px]"
          >
            <RefreshCw className={`h-4 w-4 ${loading && data ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Source label */}
      {data ? (
        <div className="mt-6">
          {data.source === 'demo' ? (
            <Alert tone="demo" title="Showing demo weather — live weather is unavailable">
              <p>{data.sourceNote}</p>
              <p className="mt-1">{risk.disclaimer}</p>
            </Alert>
          ) : (
            <Alert tone="info" icon={Info} title="Live weather connected · Open-Meteo">
              <p>{data.sourceNote}</p>
            </Alert>
          )}
        </div>
      ) : null}

      {/* Body */}
      <div className="mt-6">
        {!data && loading ? <DashboardSkeleton /> : null}

        {!data && error ? (
          <ErrorState
            title="Could not load dashboard data"
            message={error.message}
            onRetry={refresh}
          />
        ) : null}

        {data && error ? (
          <Alert tone="warning" title="Refresh failed" className="mb-5">
            <p>
              {error.message} Showing the last loaded data from {formatDateTime(data.updatedAt)}.
            </p>
          </Alert>
        ) : null}

        {data && weather && risk ? (
          <motion.div
            key={city}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className={`grid gap-5 lg:grid-cols-12 ${loading ? 'opacity-70 transition-opacity' : ''}`}
          >
            {/* Weather */}
            <Card className="relative overflow-hidden p-6 lg:col-span-5">
              <div
                className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-ice-100/70 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                    <MapPin className="h-4 w-4 text-ice-600" aria-hidden="true" />
                    {data.city.name}
                    <span className="font-normal text-slate-500">· {data.city.state}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Current conditions</p>
                </div>
                <Badge tone={data.source === 'live' ? 'emerald' : 'amber'} dot>
                  {data.source === 'live' ? 'Live · Open-Meteo' : 'Demo dataset'}
                </Badge>
              </div>

              <div className="relative mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-display text-[64px] font-extrabold leading-none tracking-tight text-navy-950">
                    {formatTemperature(weather.temperature)}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-navy-800">{weather.condition}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Feels like {formatTempPrecise(weather.feelsLike)}
                  </p>
                </div>
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-ice-50 to-blue-50 text-ice-600 ring-1 ring-ice-100">
                  <WeatherIcon
                    icon={weather.conditionIcon}
                    isDay={weather.isDay}
                    className="h-8 w-8"
                  />
                </span>
              </div>

              <div className="relative mt-6 grid grid-cols-3 gap-2.5">
                {[
                  { icon: Droplets, label: 'Humidity', value: `${Math.round(weather.humidity)}%` },
                  {
                    icon: Wind,
                    label: 'Wind',
                    value: `${Math.round(weather.windSpeed)} km/h`,
                  },
                  {
                    icon: Cloud,
                    label: 'Cloud cover',
                    value: `${Math.round(weather.cloudCover)}%`,
                  },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <m.icon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {m.label}
                    </div>
                    <p className="mt-1 text-sm font-bold text-navy-900">{m.value}</p>
                  </div>
                ))}
              </div>

              <p className="relative mt-5 text-xs text-slate-500">
                Updated {formatDateTime(data.updatedAt)} ({timeAgo(data.updatedAt)}) · auto-refreshes
                every 5 minutes
              </p>
            </Card>

            {/* Risk */}
            <Card
              className={`bg-gradient-to-br p-6 lg:col-span-4 ${
                RISK_CARD_BG[risk.level] || 'from-slate-50 via-white to-white'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-navy-900">Cold-wave risk</p>
                <RiskPill level={risk.level} pulse />
              </div>
              <div className="mt-4">
                <RiskGauge level={risk.level} score={risk.score} />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-1.5">
                {LEVELS.map((lvl) => {
                  const active = lvl.id === risk.level;
                  return (
                    <div key={lvl.id} className="text-center">
                      <div
                        className={`h-1.5 rounded-full ${active ? lvl.bar : 'bg-slate-200'}`}
                        aria-hidden="true"
                      />
                      <p
                        className={`mt-1.5 text-[10.5px] font-semibold uppercase tracking-wide ${
                          active ? RISK_TEXT[lvl.id] : 'text-slate-400'
                        }`}
                      >
                        {lvl.label}
                      </p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-center text-sm leading-relaxed text-slate-600">
                {risk.description}
              </p>
            </Card>

            {/* Quick stats */}
            <Card className="p-6 lg:col-span-3">
              <p className="text-sm font-semibold text-navy-900">Response network</p>
              <p className="mt-0.5 text-xs text-slate-500">Live counts from the database</p>
              <div className="mt-4 divide-y divide-slate-100">
                <QuickStat
                  icon={HomeIcon}
                  tone="emerald"
                  label="Beds free · demo shelters"
                  value={`${formatNumber(stats.shelters.availableBeds)} / ${formatNumber(stats.shelters.totalBeds)}`}
                  sub={`${stats.shelters.withBeds} of ${stats.shelters.total} shelters have space`}
                />
                <QuickStat
                  icon={HandHeart}
                  tone="orange"
                  label="Requests pending"
                  value={formatNumber(stats.requests.pending)}
                  sub={`${formatNumber(stats.requests.blanketsPending)} blankets still needed`}
                />
                <QuickStat
                  icon={BellRing}
                  tone="amber"
                  label="SMS alert subscribers"
                  value={formatNumber(stats.alerts.activeSubscribers)}
                  sub="Includes pilot demo records"
                />
              </div>
              <Link
                to="/volunteer"
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ice-700 transition-colors hover:text-ice-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 rounded"
              >
                Open volunteer dashboard
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>

            {/* Trend */}
            <Card className="p-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-navy-900">Next 12 hours</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Hourly temperature trend ({data.source === 'live' ? 'live forecast' : 'demo dataset'})
                  </p>
                </div>
                {trend ? (
                  <div className="flex items-center gap-2">
                    <Badge tone="cyan">Low {Math.round(trend.min)}°C</Badge>
                    <Badge tone="slate">High {Math.round(trend.max)}°C</Badge>
                  </div>
                ) : null}
              </div>

              {trend ? (
                <>
                  <Sparkline data={trend.hourly} className="mt-4 h-24 w-full" />
                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-500">
                    <span>{formatHour(trend.hourly[0].time)}</span>
                    <span>{formatHour(trend.hourly[Math.floor(trend.hourly.length / 2)].time)}</span>
                    <span>{formatHour(trend.hourly[trend.hourly.length - 1].time)}</span>
                  </div>
                  <p className="mt-4 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-600">
                    {trend.delta <= -1 ? (
                      <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-ice-600" aria-hidden="true" />
                    ) : (
                      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-ember-500" aria-hidden="true" />
                    )}
                    {trend.summary}
                  </p>
                </>
              ) : (
                <EmptyState
                  className="mt-4 py-8"
                  icon={Thermometer}
                  title="Hourly trend unavailable"
                  description="The weather source did not return hourly temperatures for this city."
                />
              )}
            </Card>

            {/* Recommendations */}
            <Card className="p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-50 text-ice-700">
                    <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Safety recommendations</p>
                    <p className="text-xs text-slate-500">For {risk.label.toLowerCase()} risk conditions</p>
                  </div>
                </div>
                <Badge tone={RISK_TONES[risk.level] || 'slate'}>{risk.label}</Badge>
              </div>

              <ul className="mt-4 space-y-3">
                {risk.recommendations.map((rec) => (
                  <li key={rec} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-navy-800">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-ice-600"
                      aria-hidden="true"
                    />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                {risk.disclaimer}
              </p>
            </Card>

            {/* Shelters preview */}
            <Card className="p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-navy-900">Demo night shelters with space</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Prayagraj · demonstration records, not verified listings
                  </p>
                </div>
                <Badge tone="amber">Demo records</Badge>
              </div>

              <div className="mt-4 space-y-2.5">
                {sheltersLoading ? (
                  <>
                    <Skeleton className="h-16 rounded-xl" />
                    <Skeleton className="h-16 rounded-xl" />
                    <Skeleton className="h-16 rounded-xl" />
                  </>
                ) : topShelters.length ? (
                  topShelters.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">{s.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {s.area} · {s.scheduleLabel}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge tone="emerald">{s.availableBeds} beds free</Badge>
                        <Badge tone={s.isOpenNow ? 'blue' : 'slate'} dot>
                          {s.isOpenNow ? 'Open now' : 'Closed now'}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    className="py-8"
                    icon={HomeIcon}
                    title="No shelter data"
                    description="Shelter demo records could not be loaded right now."
                  />
                )}
              </div>

              <Link
                to="/shelters"
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ice-700 transition-colors hover:text-ice-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 rounded"
              >
                Open the shelter map
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>

            {/* AI assistant CTA */}
            <div className="relative overflow-hidden rounded-2xl bg-navy-950 p-6 text-white shadow-card lg:col-span-5">
              <div
                className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-ice-500/25 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-grid-light opacity-50"
                aria-hidden="true"
              />
              <div className="relative">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-ice-300 ring-1 ring-white/10">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl font-extrabold text-white">
                  Turn tonight&apos;s risk into a Hindi safety alert.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-200">
                  Generate a short, practical alert for your family — then listen to it aloud with
                  AI voice. Works in Hindi and English.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Button to="/assistant" size="sm" variant="light">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Open AI Assistant
                  </Button>
                  <Button to="/alerts" size="sm" variant="ghost" className="text-ice-200 hover:bg-white/10 hover:text-white">
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                    Get SMS alerts
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
