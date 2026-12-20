import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  AudioLines,
  Droplets,
  HandHeart,
  Home as HomeIcon,
  Sparkles,
  Thermometer,
  Wind,
  WifiOff,
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import RiskPill from '../ui/RiskPill';
import Skeleton from '../ui/Skeleton';
import WeatherIcon from '../dashboard/WeatherIcon';
import { formatNumber, formatTemperature, formatTempPrecise } from '../../utils/format';

function HeroSkeleton() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none" aria-hidden="true">
      <Card className="p-6 sm:p-7">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-14 w-36" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-12 w-12 rounded-2xl" />
        </div>
        <div className="mt-6 grid grid-cols-3 gap-2.5">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
        <Skeleton className="mt-5 h-10 w-full" />
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    </div>
  );
}

export default function NetworkVisual({ data, loading, error, onRetry }) {
  if (loading) return <HeroSkeleton />;

  if (error || !data) {
    return (
      <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
        <Card className="p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <WifiOff className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-bold text-navy-950">Live snapshot unavailable</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                The dashboard data could not be loaded. You can still request blankets or browse
                shelters — help does not have to wait for the dashboard.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button to="/request" size="sm">
              Find help now
            </Button>
            <Button to="/shelters" variant="secondary" size="sm">
              Browse shelters
            </Button>
            {onRetry ? (
              <Button variant="ghost" size="sm" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </div>
        </Card>
      </div>
    );
  }

  const { city, weather, risk, stats } = data;
  const shelters = stats?.shelters || {};
  const openRequests = stats?.requests?.pending || 0;

  const metrics = [
    { icon: Wind, label: 'Wind', value: `${Math.round(weather.windSpeed)} km/h` },
    { icon: Droplets, label: 'Humidity', value: `${Math.round(weather.humidity)}%` },
    { icon: Thermometer, label: 'Feels like', value: formatTempPrecise(weather.feelsLike) },
  ];

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-ice-300/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-blue-300/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <Card className="relative overflow-hidden border-white/70 bg-white/90 p-6 shadow-lift backdrop-blur-xl sm:p-7">
            <div
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-ice-500 to-ember-400"
              aria-hidden="true"
            />

            <div className="absolute -top-3.5 left-5 z-10 hidden items-center gap-2 rounded-full border border-ember-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-ember-700 shadow-card sm:inline-flex">
              <HandHeart className="h-3.5 w-3.5" aria-hidden="true" />
              {formatNumber(openRequests)} blanket {openRequests === 1 ? 'request' : 'requests'} awaiting help
            </div>

            <div className="flex items-start justify-between gap-4 pt-2">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span
                      className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${
                        data.source === 'live' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    <span
                      className={`relative inline-flex h-2 w-2 rounded-full ${
                        data.source === 'live' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                  </span>
                  {data.source === 'live' ? 'Live conditions' : 'Demo conditions'} · {city.name}
                </div>
                <div className="mt-3 flex items-end gap-3">
                  <p className="font-display text-[58px] font-extrabold leading-none tracking-tight text-navy-950 sm:text-[64px]">
                    {formatTemperature(weather.temperature)}
                  </p>
                  <div className="pb-1.5">
                    <p className="text-sm font-semibold text-navy-800">{weather.condition}</p>
                    <p className="text-xs text-slate-500">
                      Feels like {formatTempPrecise(weather.feelsLike)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ice-50 to-blue-50 text-ice-600 ring-1 ring-ice-100">
                  <WeatherIcon
                    icon={weather.conditionIcon}
                    isDay={weather.isDay}
                    className="h-6 w-6"
                  />
                </span>
                <RiskPill level={risk.level} pulse />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2.5">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <m.icon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {m.label}
                  </div>
                  <p className="mt-1 text-sm font-bold text-navy-900">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-ice-100 bg-ice-50/60 px-3.5 py-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ice-600" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-ice-900">{risk.description}</p>
            </div>
          </Card>
        </motion.div>

        <div className="relative mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}
          >
            <Link
              to="/shelters"
              className="group block h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-ice-200 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <HomeIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <Badge tone="amber">Demo listings</Badge>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-950">
                {formatNumber(shelters.availableBeds)}
                <span className="ml-1.5 text-sm font-semibold text-slate-400">
                  / {formatNumber(shelters.totalBeds)} beds free
                </span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {shelters.withBeds} of {shelters.total} Prayagraj demo shelters show free beds.
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ice-700">
                Find a shelter
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          >
            <Link
              to="/assistant"
              className="group relative block h-full overflow-hidden rounded-2xl border border-white/10 bg-navy-950 p-5 text-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400"
            >
              <div
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-ice-500/25 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-ice-300 ring-1 ring-white/10">
                  <AudioLines className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <Badge tone="darkGlass">हिंदी · AI</Badge>
              </div>
              <p className="relative mt-3 text-sm font-bold text-white">Hindi safety alert ready</p>
              <p className="relative mt-1 text-xs leading-relaxed text-navy-300">
                Hear tonight&apos;s cold-wave guidance in one tap.
              </p>
              <span className="relative mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ice-300">
                Listen now
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
