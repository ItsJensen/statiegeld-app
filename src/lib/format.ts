import type { Crowd, MachineStatus } from '../types';

const euroFormatter = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Rondt af op hele centen. Gebruik dit voor elke berekening met bedragen. */
export function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Formatteert een bedrag als "€ 3,40". Negatieve bedragen worden "-€ 3,40".
 * Met `{ signed: true }` krijgen positieve bedragen een plusteken: "+€ 3,40".
 */
export function formatEuro(value: number, options: { signed?: boolean } = {}): string {
  const rounded = roundCents(value);
  const base = euroFormatter.format(Math.abs(rounded));
  if (rounded < 0) return `-${base}`;
  if (options.signed && rounded > 0) return `+${base}`;
  return base;
}

/** "12 nov 2026", of met `{ withTime: true }` "12 nov 2026, 14:00". */
export function formatDate(iso: string, options: { withTime?: boolean } = {}): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(options.withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
    .format(date)
    .replace(/\./g, '');
}

/** Korte maandnaam, bv. "nov". Handig voor staafdiagrammen. */
export function formatMonthShort(iso: string): string {
  return new Intl.DateTimeFormat('nl-NL', { month: 'short' }).format(new Date(iso)).replace(/\./g, '');
}

/** Afstand in km als tekst: "450 m" onder 1 km, anders "1,2 km". */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m`;
  return `${new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 }).format(km)} km`;
}

export interface LatLng {
  lat: number;
  lng: number;
}

/** Afstand in kilometers tussen twee punten (haversine). */
export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function statusLabel(status: MachineStatus): string {
  switch (status) {
    case 'working':
      return 'Werkt';
    case 'defect':
      return 'Defect';
    case 'full':
      return 'Vol';
  }
}

export function crowdLabel(crowd: Crowd): string {
  switch (crowd) {
    case 'quiet':
      return 'Rustig';
    case 'normal':
      return 'Normaal';
    case 'busy':
      return 'Druk';
  }
}

/** Hex-kleur per status (zelfde waarden als de tokens), bv. voor kaartmarkers. */
export function statusColor(status: MachineStatus): string {
  switch (status) {
    case 'working':
      return '#2e9e6b';
    case 'defect':
      return '#d9534f';
    case 'full':
      return '#e0a526';
  }
}

/** Hex-kleur per drukte. */
export function crowdColor(crowd: Crowd): string {
  switch (crowd) {
    case 'quiet':
      return '#2e9e6b';
    case 'normal':
      return '#55656f';
    case 'busy':
      return '#e0a526';
  }
}
