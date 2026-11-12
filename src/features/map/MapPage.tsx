import L from 'leaflet';
import { Clock, MapPinOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { Button, Card, CrowdChip, EmptyState, StatusChip } from '../../components/ui';
import { USER_POSITION } from '../../data/constants';
import { cn } from '../../lib/cn';
import { distanceKm, formatDistance, statusColor, statusLabel } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Location, MachineStatus } from '../../types';
import { LocationSheet } from './LocationSheet';

type FilterKey = 'all' | 'working' | 'quiet';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Alles' },
  { key: 'working', label: 'Werkt' },
  { key: 'quiet', label: 'Rustig' },
];

const MAP_CENTER: [number, number] = [USER_POSITION.lat, USER_POSITION.lng];
const MAP_ZOOM = 13;

const STATUS_GLYPH: Record<MachineStatus, string> = {
  working: '&#10003;',
  defect: '&#10005;',
  full: '!',
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Marker met kleur, symbool en (verborgen) tekst, zodat status niet alleen aan kleur hangt.
 * Het Leaflet-element zelf (44 px) is het aanraakdoel; de cirkel erin is 28 px.
 */
function createLocationIcon(location: Location, selected: boolean): L.DivIcon {
  const color = statusColor(location.status);
  const name = escapeHtml(`${location.name}, ${statusLabel(location.status)}`);
  const size = selected ? 34 : 28;
  const ring = selected ? 'box-shadow:0 0 0 4px rgba(15,74,102,.35),0 2px 6px rgba(0,0,0,.3);' : 'box-shadow:0 2px 6px rgba(0,0,0,.3);';
  // Gele achtergrond met witte tekst haalt geen contrast: donkere tekst op "vol".
  const glyphColor = location.status === 'full' ? '#1c2b33' : '#ffffff';
  return L.divIcon({
    className: 'map-pin',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <span aria-hidden="true" style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #fff;color:${glyphColor};font:700 14px/1 system-ui,sans-serif;${ring}">${STATUS_GLYPH[location.status]}</span>
      <span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;">${name}</span>
    </span>`,
  });
}

const userIcon = L.divIcon({
  className: 'map-pin',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  html: `<span aria-hidden="true" style="display:block;width:28px;height:28px;border-radius:9999px;background:rgba(15,95,133,.2);">
    <span style="display:block;width:16px;height:16px;margin:6px;border-radius:9999px;background:#0f5f85;border:3px solid #fff;box-sizing:border-box;box-shadow:0 1px 4px rgba(0,0,0,.35);"></span>
  </span>`,
});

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
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      locations
        .map((location) => ({ location, km: distanceKm(USER_POSITION, location) }))
        .sort((a, b) => a.km - b.km),
    [locations],
  );

  const visible = useMemo(
    () =>
      sorted.filter(({ location }) => {
        if (filter === 'working') return location.status === 'working';
        if (filter === 'quiet') return location.status === 'working' && location.crowd === 'quiet';
        return true;
      }),
    [sorted, filter],
  );

  const selected = selectedId ? (locations.find((l) => l.id === selectedId) ?? null) : null;

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Filter locaties" className="flex flex-wrap gap-2">
        {FILTERS.map(({ key, label }) => {
          const pressed = filter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={pressed}
              onClick={() => setFilter(key)}
              className={cn(
                'min-h-11 min-w-11 rounded-full border px-5 font-semibold transition-colors duration-150 ease-out',
                pressed
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-line bg-surface text-primary hover:bg-primary-600/10',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <div
          role="region"
          aria-label="Kaart met statiegeldautomaten"
          className="relative isolate overflow-hidden rounded-card border border-line"
        >
          <MapContainer
            center={MAP_CENTER}
            zoom={MAP_ZOOM}
            scrollWheelZoom={false}
            className="h-[300px] w-full"
          >
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers'
              maxZoom={19}
            />
            <Marker position={MAP_CENTER} icon={userIcon} interactive={false} keyboard={false} zIndexOffset={-500} />
            {visible.map(({ location }) => (
              <LocationMarker
                key={location.id}
                location={location}
                selected={location.id === selectedId}
                onSelect={setSelectedId}
              />
            ))}
          </MapContainer>
        </div>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-3 rounded-full border-2 border-white bg-primary-600 shadow-[0_0_0_1px_var(--color-line)]" />
            Jij bent hier
          </span>
          <span>Markers: &#10003; werkt, &#10005; defect, ! vol</span>
        </p>
      </div>

      <section aria-labelledby="map-list-title" className="flex flex-col gap-3">
        <h2 id="map-list-title" className="text-[18px]">
          Dichtbij
        </h2>
        <p role="status" className="-mt-2 text-small text-muted">
          {visible.length === 1 ? '1 locatie' : `${visible.length} locaties`}, dichtstbijzijnde eerst
        </p>

        {visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={<MapPinOff size={32} aria-hidden />}
              title="Geen locaties gevonden"
              description="Met dit filter is er nu geen automaat beschikbaar. Probeer een ander filter."
              action={
                <Button variant="secondary" onClick={() => setFilter('all')}>
                  Toon alle locaties
                </Button>
              }
            />
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {visible.map(({ location, km }) => (
              <Card as="li" key={location.id} padded={false}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setSelectedId(location.id)}
                  className="flex min-h-11 w-full flex-col gap-2 rounded-card p-4 text-left transition-colors duration-150 ease-out hover:bg-bg"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 font-semibold text-ink">{location.name}</span>
                    <span className="shrink-0 text-small font-semibold text-primary-600">{formatDistance(km)}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusChip status={location.status} />
                    <CrowdChip crowd={location.crowd} />
                  </span>
                  <span className="flex items-center gap-1.5 text-small text-muted">
                    <Clock size={16} aria-hidden />
                    <span className="sr-only">Openingstijden: </span>
                    {location.openingHours}
                  </span>
                </button>
              </Card>
            ))}
          </ul>
        )}
      </section>

      <LocationSheet
        location={selected}
        onClose={() => setSelectedId(null)}
        onSelectLocation={setSelectedId}
      />
    </div>
  );
}
