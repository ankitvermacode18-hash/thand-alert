import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

function mapDirectionsUrl(shelter) {
  const query = encodeURIComponent(`${shelter.lat},${shelter.lng}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
}

export default function ShelterCard({ shelter, selected, onSelect, onShowOnMap }) {
  const free = shelter.availableBeds > 0;
  const pct = Math.round((shelter.availableBeds / shelter.totalBeds) * 100);

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-soft transition-all duration-200 ${
        selected
          ? 'border-ice-300 ring-2 ring-ice-300/70 shadow-card'
          : 'border-slate-200/80 hover:border-ice-200 hover:shadow-card'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onSelect(shelter.id)}
            aria-pressed={selected}
            className="text-left text-[15px] font-bold leading-snug text-navy-950 transition-colors hover:text-ice-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 rounded"
          >
            {shelter.name}
          </button>
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-relaxed text-slate-600">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {shelter.address}
              <span className="mt-1 block text-xs font-medium text-ice-700">{shelter.area}</span>
            </span>
          </p>
        </div>
        <Badge tone="amber" className="shrink-0">
          Demo record
        </Badge>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <Badge tone={shelter.isOpenNow ? 'blue' : 'slate'} dot>
          {shelter.isOpenNow ? 'Open now (demo schedule)' : 'Closed now (demo schedule)'}
        </Badge>
        <Badge tone={free ? 'emerald' : 'slate'}>
          {free ? `${shelter.availableBeds} of ${shelter.totalBeds} beds free` : 'Full'}
        </Badge>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11.5px] font-medium text-slate-500">
          <span>Bed availability (demo data)</span>
          <span className="font-semibold text-navy-800">
            {shelter.availableBeds} / {shelter.totalBeds} free
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              free ? 'bg-gradient-to-r from-ice-500 to-blue-600' : 'bg-slate-300'
            }`}
            style={{ width: `${Math.max(pct, free ? 6 : 0)}%` }}
          />
        </div>
      </div>

      {shelter.facilities?.length ? (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {shelter.facilities.map((f) => (
            <span
              key={f}
              className="rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600"
            >
              {f}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {shelter.scheduleLabel}
        </span>
        <a
          href={`tel:${shelter.contact.replace(/\s/g, '')}`}
          className="inline-flex items-center gap-1.5 font-medium text-navy-700 transition-colors hover:text-ice-700"
          title="Demo contact number — not monitored"
        >
          <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {shelter.contact}
          <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-600">demo</span>
        </a>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          href={mapDirectionsUrl(shelter)}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          size="sm"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          Get directions
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onShowOnMap(shelter.id)}>
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {selected ? 'Selected on map' : 'Show on map'}
        </Button>
      </div>
    </article>
  );
}
