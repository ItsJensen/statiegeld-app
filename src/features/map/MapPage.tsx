import type L from 'leaflet';
import { LocateFixed, Navigation } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AttributionControl, MapContainer, Marker, TileLayer } from 'react-leaflet';
import { useSearchParams } from 'react-router-dom';
import { IconButton } from '../../components/ui';
import { USER_POSITION } from '../../data/constants';
import { cn } from '../../lib/cn';
import { distanceKm, statusLabel } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Location } from '../../types';
import { LocationSheet } from './LocationSheet';
import { MapPanel, type MapItem } from './MapPanel';
import { createLocationIcon, userIcon } from './markers';
import './map.css';

type FilterKey = 'all' | 'working' | 'quiet';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Alles' },
  { key: 'working', label: 'Werkt' },
  { key: 'quiet', label: 'Rustig' },
];

const MAP_CENTER: [number, number] = [USER_POSITION.lat, USER_POSITION.lng];
const MAP_ZOOM = 14;
/** Hoogte van de rij met "Dichtstbijzijnde" en "Mijn locatie" boven het paneel (48 px + 12 px) */
const ACTION_ROW = 60;

/*
 * DESIGN.md noemt CARTO Voyager. CARTO levert die rastertegels sinds kort alleen nog met een
 * API-sleutel (zonder sleutel staat er een "API KEY REQUIRED"-watermerk over elke tegel).
 * Daarom staat hier standaard OpenStreetMap; map.css maakt de kleuren rustiger. Heb je een
 * CARTO-sleutel, zet dan CARTO_TILES in plaats van OSM_TILES.
 */
const OSM_TILES = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  subdomains: 'abc',
};
// const CARTO_TILES = {
//   url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?api_key=...',
//   attribution: '&copy; OpenStreetMap, &copy; <a href="https://carto.com/attributions">CARTO</a>',
//   subdomains: 'abcd',
// };
const TILES = OSM_TILES;

function matchesFilter(location: Location, filter: FilterKey): boolean {
  if (filter === 'working') return location.status === 'working';
  if (filter === 'quiet') return location.status === 'working' && location.crowd === 'quiet';
  return true;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface FocusRequest {
  lat: number;
  lng: number;
  /** Minimale zoom; de huidige zoom blijft behouden als die groter is */
  minZoom: number;
  instant?: boolean;
}

/**
 * Zet het punt in het midden van het zichtbare kaartdeel: onder de filterpillen en boven het
 * paneel (en de knoppenrij). Zo valt een geselecteerde marker nooit achter het paneel.
 */
function centerWithInsets(map: L.Map, root: HTMLElement, request: FocusRequest) {
  const mapRect = map.getContainer().getBoundingClientRect();
  const filters = root.querySelector<HTMLElement>('[data-map-filters]');
  const panel = root.querySelector<HTMLElement>('[data-map-panel]');
  const summary = root.querySelector<HTMLElement>('[data-map-panel-summary]');

  const top = filters ? filters.getBoundingClientRect().bottom - mapRect.top + 8 : 0;
  const bottom =
    panel && summary ? mapRect.bottom - panel.getBoundingClientRect().bottom + summary.offsetHeight + ACTION_ROW : 0;

  const size = map.getSize();
  const targetY = top + Math.max(size.y - top - bottom, 0) / 2;
  const zoom = Math.max(map.getZoom(), request.minZoom);
  const point = map.project([request.lat, request.lng], zoom).add([0, size.y / 2 - targetY]);
  const center = map.unproject(point, zoom);

  if (request.instant || prefersReducedMotion()) {
    map.setView(center, zoom, { animate: false });
  } else {
    map.flyTo(center, zoom, { duration: 0.7 });
  }
}

function LocationMarker({
  location,
  selected,
  onSelect,
}: {
  location: Location;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const icon = useMemo(() => createLocationIcon(location, selected), [location, selected]);
  return (
    <Marker
      position={[location.lat, location.lng]}
      icon={icon}
      title={`${location.name}, ${statusLabel(location.status)}`}
      zIndexOffset={selected ? 1000 : 0}
      eventHandlers={{ click: () => onSelect(location.id) }}
    />
  );
}

export default function MapPage() {
  const locations = useAppStore((s) => s.locations);
  const [searchParams] = useSearchParams();
  const locParam = searchParams.get('loc');

  const rootRef = useRef<HTMLDivElement>(null);
  const appliedParam = useRef<string | null>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [request, setRequest] = useState<FocusRequest | null>(null);

  const sorted = useMemo<MapItem[]>(
    () =>
      locations
        .map((location) => ({ location, km: distanceKm(USER_POSITION, location) }))
        .sort((a, b) => a.km - b.km),
    [locations],
  );

  const visible = useMemo(() => sorted.filter(({ location }) => matchesFilter(location, filter)), [sorted, filter]);

  const nearestWorking = useMemo(() => sorted.find(({ location }) => location.status === 'working') ?? null, [sorted]);

  // Het paneel toont de selectie, of anders de dichtstbijzijnde werkende automaat in het filter.
  const current = useMemo(
    () =>
      visible.find(({ location }) => location.id === selectedId) ??
      visible.find(({ location }) => location.status === 'working') ??
      visible[0] ??
      null,
    [visible, selectedId],
  );

  const detailLocation = detailId ? (locations.find((l) => l.id === detailId) ?? null) : null;

  // Verplaatsen gebeurt na het renderen, zodat het paneel al ingeklapt is en we de
  // juiste ruimte onder de marker kunnen meten.
  useEffect(() => {
    if (!map || !request || !rootRef.current) return;
    centerWithInsets(map, rootRef.current, request);
  }, [map, request]);

  /** Selecteert, centreert de kaart en klapt het paneel in. Past het filter aan als het de locatie zou verbergen. */
  const selectLocation = useCallback(
    (id: string, options?: { instant?: boolean }) => {
      const location = locations.find((l) => l.id === id);
      if (!location) return;
      if (!matchesFilter(location, filter)) setFilter(location.status === 'working' ? 'working' : 'all');
      setSelectedId(id);
      setExpanded(false);
      setRequest({ lat: location.lat, lng: location.lng, minZoom: 15, instant: options?.instant });
    },
    [locations, filter],
  );

  // Eerste weergave en ?loc=<id>: centreer op de gebruiker, of selecteer de gevraagde locatie.
  useEffect(() => {
    if (!map) return;
    const key = locParam ?? '';
    if (appliedParam.current === key) return;
    const first = appliedParam.current === null;
    appliedParam.current = key;
    if (locParam && locations.some((l) => l.id === locParam)) {
      selectLocation(locParam, { instant: true });
    } else if (first) {
      setRequest({ ...USER_POSITION, minZoom: MAP_ZOOM, instant: true });
    }
  }, [map, locParam, locations, selectLocation]);

  // Een tik op de kaart klapt de uitgeklapte lijst weer in.
  useEffect(() => {
    if (!map) return;
    const collapse = () => setExpanded(false);
    map.on('click', collapse);
    return () => {
      map.off('click', collapse);
    };
  }, [map]);

  const changeFilter = (next: FilterKey) => {
    setFilter(next);
    const selected = locations.find((l) => l.id === selectedId);
    if (selected && !matchesFilter(selected, next)) setSelectedId(null);
  };

  const goToNearest = () => {
    if (nearestWorking) selectLocation(nearestWorking.location.id);
  };

  const goToUser = () => {
    setExpanded(false);
    setRequest({ ...USER_POSITION, minZoom: 15 });
  };

  const statusText = `${visible.length} ${visible.length === 1 ? 'locatie' : 'locaties'} zichtbaar`;

  return (
    <div ref={rootRef} className="map-root relative h-full w-full overflow-hidden">
      <div role="region" aria-label="Kaart met statiegeldautomaten" className="absolute inset-0">
        <MapContainer
          ref={setMap}
          center={MAP_CENTER}
          zoom={MAP_ZOOM}
          zoomControl={false}
          attributionControl={false}
          className="h-full w-full"
        >
          <TileLayer url={TILES.url} subdomains={TILES.subdomains} attribution={TILES.attribution} maxZoom={19} />
          <AttributionControl position="topright" prefix={false} />
          {visible.map(({ location }) => (
            <LocationMarker
              key={location.id}
              location={location}
              selected={location.id === selectedId}
              onSelect={selectLocation}
            />
          ))}
          <Marker position={MAP_CENTER} icon={userIcon} interactive={false} keyboard={false} zIndexOffset={2000} />
        </MapContainer>
      </div>

      <div
        role="group"
        aria-label="Filter locaties"
        data-map-filters
        className="absolute left-3 z-(--z-float) flex gap-2"
        style={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
      >
        {FILTERS.map(({ key, label }) => {
          const pressed = filter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={pressed}
              onClick={() => changeFilter(key)}
              className={cn(
                'min-h-11 min-w-11 rounded-full px-5 text-[16px] font-semibold shadow-float',
                'transition-[background-color,color,transform] duration-150 ease-(--ease-soft) active:scale-[0.97]',
                pressed ? 'bg-ink text-white' : 'bg-surface text-ink hover:bg-fill',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div
        className="pointer-events-none absolute inset-x-3 z-(--z-float) flex flex-col gap-3"
        style={{ bottom: 'calc(var(--nav-h) + 8px)' }}
      >
        <div className="flex items-end justify-between gap-3">
          <button
            type="button"
            onClick={goToNearest}
            disabled={!nearestWorking}
            className={cn(
              'pointer-events-auto inline-flex h-12 items-center gap-2 rounded-button bg-surface px-5 text-[16px] font-semibold text-ink shadow-float select-none',
              'transition-[background-color,transform] duration-150 ease-(--ease-soft) hover:bg-fill active:scale-[0.97] disabled:text-muted',
            )}
          >
            <Navigation size={20} className="text-accent-700" aria-hidden />
            Dichtstbijzijnde
          </button>
          <IconButton
            variant="floating"
            size={48}
            aria-label="Mijn locatie"
            onClick={goToUser}
            className="pointer-events-auto"
          >
            <LocateFixed size={24} aria-hidden />
          </IconButton>
        </div>

        <MapPanel
          items={visible}
          current={current}
          expanded={expanded}
          onToggle={() => setExpanded((value) => !value)}
          onPick={selectLocation}
          onDetails={setDetailId}
          onShowAll={() => setFilter('all')}
        />
      </div>

      <p role="status" className="sr-only">
        {statusText}
      </p>

      <LocationSheet
        location={detailLocation}
        onClose={() => setDetailId(null)}
        onSelectLocation={(id) => {
          setDetailId(id);
          selectLocation(id);
        }}
      />
    </div>
  );
}
