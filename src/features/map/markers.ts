import L from 'leaflet';
import { statusColor, statusLabel } from '../../lib/format';
import type { Location, MachineStatus } from '../../types';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const svg = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;

/** Vinkje, kruis en uitroepteken: status is nooit alleen kleur. */
const STATUS_ICON: Record<MachineStatus, string> = {
  working: svg('<path d="M5 12.5 9.5 17 19 7.5"/>'),
  defect: svg('<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>'),
  full: svg('<path d="M12 5.5v8"/><path d="M12 18.5h.01"/>'),
};

/**
 * Locatiemarker: cirkel van 36 px (geselecteerd 44 px) in de statuskleur met wit icoon,
 * in een aanraakdoel van 44 px. De toegankelijke naam staat als verborgen tekst in de marker.
 */
export function createLocationIcon(location: Location, selected: boolean): L.DivIcon {
  const name = escapeHtml(`${location.name}, ${statusLabel(location.status)}`);
  const classes = ['map-pin', selected && 'map-pin--selected', location.status === 'full' && 'map-pin--full']
    .filter(Boolean)
    .join(' ');
  return L.divIcon({
    className: classes,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<span class="map-pin__hit"><span class="map-pin__disc" style="background:${statusColor(location.status)}">${STATUS_ICON[location.status]}</span><span class="map-sr">${name}</span></span>`,
  });
}

/** "Jij bent hier": blauwe stip van 16 px met witte rand en lichte halo. */
export const userIcon = L.divIcon({
  className: 'map-pin',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  html: '<span class="map-user" role="img" aria-label="Jij bent hier"><span class="map-user__dot"></span></span>',
});
