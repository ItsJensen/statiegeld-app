import type { Location } from '../../types';

/** Opent een looproute naar de automaat in de kaartenapp van de telefoon (Google Maps). */
export function openRoute(location: Pick<Location, 'lat' | 'lng'>): void {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}&travelmode=walking`;
  window.open(url, '_blank', 'noopener');
}
