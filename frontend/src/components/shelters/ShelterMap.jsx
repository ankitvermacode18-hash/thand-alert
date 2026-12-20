import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useServices } from '../../context/ServicesContext';
import { API_BASE } from '../../services/api';

const PRAYAGRAJ_CENTER = [25.4358, 81.8463];

const HOME_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function makeIcon(shelter, selected) {
  const cls = `ta-pin ${selected ? 'selected' : ''} ${shelter.availableBeds > 0 ? 'available' : 'full'}`;
  const html = `<div class="${cls}">
    <svg viewBox="0 0 36 44" width="36" height="44" aria-hidden="true">
      <path d="M18 0C8.06 0 0 7.84 0 17.5 0 30.2 18 44 18 44s18-13.8 18-26.5C36 7.84 27.94 0 18 0z" fill="currentColor"/>
      <circle cx="18" cy="17" r="12" fill="rgba(255,255,255,0.16)"/>
    </svg>
    <span class="ta-pin-icon">${HOME_ICON}</span>
  </div>`;
  return L.divIcon({
    className: 'thandalert-marker',
    html,
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -40],
  });
}

function popupHtml(shelter) {
  const beds =
    shelter.availableBeds > 0
      ? `<span class="ta-popup-beds">${shelter.availableBeds} of ${shelter.totalBeds} beds free</span>`
      : `<span class="ta-popup-beds full">Full · ${shelter.totalBeds} beds</span>`;
  return `<div>
    <div class="ta-popup-title">${escapeHtml(shelter.name)}</div>
    <div class="ta-popup-meta">${escapeHtml(shelter.area)} · ${escapeHtml(shelter.scheduleLabel)}</div>
    ${beds}
    <div class="ta-popup-demo">Demo record — availability not verified. Call ahead before travelling.</div>
  </div>`;
}

export default function ShelterMap({ shelters = [], selectedId, onSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [mapReady, setMapReady] = useState(0);
  const { health } = useServices();

  const mapConfig = useMemo(() => {
    const m = health?.maps;
    if (m?.provider === 'amazon-location') {
      return {
        provider: 'amazon-location',
        tileUrl: `${API_BASE}/maps/tiles/{z}/{x}/{y}`,
        attribution: m.attribution || '© OpenStreetMap contributors · Tiles via Amazon Location Service',
        maxZoom: m.maxZoom || 19,
      };
    }
    return {
      provider: 'osm',
      tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    };
  }, [health]);

  // Initialise the Leaflet map once per tile configuration.
  useEffect(() => {
    if (!containerRef.current) return undefined;
    const map = L.map(containerRef.current, {
      center: PRAYAGRAJ_CENTER,
      zoom: 13,
      scrollWheelZoom: false,
      zoomControl: true,
    });
    mapRef.current = map;
    L.tileLayer(mapConfig.tileUrl, {
      attribution: mapConfig.attribution,
      maxZoom: mapConfig.maxZoom,
    }).addTo(map);

    const sizeTimer = window.setTimeout(() => map.invalidateSize(), 180);
    setMapReady((t) => t + 1);

    return () => {
      window.clearTimeout(sizeTimer);
      markersRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [mapConfig.tileUrl, mapConfig.attribution, mapConfig.maxZoom]);

  // Fit the view whenever the filtered shelter list changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !shelters.length) return;
    const bounds = L.latLngBounds(shelters.map((s) => [s.lat, s.lng]));
    map.fitBounds(bounds, { padding: [42, 42], maxZoom: 14 });
  }, [shelters, mapReady]);

  // Rebuild markers when shelters or the selection change.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    markersRef.current.forEach((marker) => map.removeLayer(marker));
    markersRef.current.clear();

    shelters.forEach((s) => {
      const selected = s.id === selectedId;
      const marker = L.marker([s.lat, s.lng], {
        icon: makeIcon(s, selected),
        zIndexOffset: selected ? 1000 : s.availableBeds > 0 ? 200 : 100,
        title: s.name,
        keyboard: true,
      });
      marker.bindPopup(popupHtml(s), { closeButton: true, maxWidth: 260 });
      marker.on('click', () => {
        if (onSelectRef.current) onSelectRef.current(s.id);
      });
      marker.addTo(map);
      markersRef.current.set(s.id, marker);
    });
  }, [shelters, selectedId, mapReady]);

  // Pan to and open the popup for the selected shelter.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selectedId) return;
    const shelter = shelters.find((s) => s.id === selectedId);
    const marker = markersRef.current.get(selectedId);
    if (shelter && marker) {
      map.flyTo([shelter.lat, shelter.lng], Math.max(map.getZoom(), 14), { duration: 0.55 });
      marker.openPopup();
    }
  }, [selectedId, shelters, mapReady]);

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="application"
        aria-label="Interactive map of demonstration night shelters in Prayagraj"
      />

      <div className="pointer-events-none absolute bottom-6 left-3 z-[500] flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200/80 bg-white/95 px-3 py-2 text-[11px] font-medium text-slate-600 shadow-card backdrop-blur">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-ice-600" aria-hidden="true" />
          Beds free
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" aria-hidden="true" />
          Full
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" aria-hidden="true" />
          Selected
        </span>
      </div>

      {mapConfig.provider === 'amazon-location' ? (
        <div className="pointer-events-none absolute right-3 top-3 z-[500] rounded-full border border-slate-200/80 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-navy-800 shadow-card backdrop-blur">
          Tiles via Amazon Location Service
        </div>
      ) : null}
    </div>
  );
}
