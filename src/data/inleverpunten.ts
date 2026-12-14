import { create } from 'zustand';
import type { Crowd, Location, MachineStatus } from '../types';
import { locations as demoLocations } from './locations';

/**
 * Echte inleverpunten van Statiegeld Nederland (Locatiewijzer, opgehaald 14-12-2026).
 * Het bestand public/inleverpunten.json wordt gemaakt met scripts/inleverpunten.py.
 *
 * Status (werkt / vol / defect) en drukte zijn NIET openbaar: die simuleren we per punt,
 * vast per punt en per uur, zodat de demo laat zien wat de app met live data zou doen.
 */
type Row = [number, string, string, string, number, number, string, number];

const FLAG = {
  grootPet: 1 << 0,
  kleinPet: 1 << 1,
  blik: 1 << 2,
  glas: 1 << 3,
  krat: 1 << 4,
  bonnetje: 1 << 5,
  donatie: 1 << 6,
  tikkie: 1 << 7,
  automaat: 1 << 8,
  vrij: 1 << 9,
  bulk: 1 << 10,
};

/** Kleine, vaste hash zodat elk punt altijd dezelfde gesimuleerde status krijgt. */
function hash(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function simulatedStatus(id: number): MachineStatus {
  const h = hash(id);
  return h < 0.06 ? 'defect' : h < 0.13 ? 'full' : 'working';
}

function simulatedCrowd(id: number): Crowd {
  const hour = new Date().getHours();
  const peak = (hour >= 11 && hour <= 13) || (hour >= 16 && hour <= 19) ? 0.25 : 0;
  const h = hash(id * 31 + hour) + peak;
  return h < 0.45 ? 'quiet' : h < 0.85 ? 'normal' : 'busy';
}

/** Index van vandaag in ma..zo. */
function todayIndex(): number {
  return (new Date().getDay() + 6) % 7;
}

function toLocation(row: Row): Location {
  const [id, name, street, postcodeCity, lat, lng, hours, flags] = row;
  const has = (f: number) => (flags & f) !== 0;
  const week = hours.split('|');
  const accepts = [
    has(FLAG.grootPet) && 'Grote PET-flessen',
    has(FLAG.kleinPet) && 'Kleine PET-flessen',
    has(FLAG.blik) && 'Blikjes',
    has(FLAG.glas) && 'Glas',
    has(FLAG.krat) && 'Kratten',
  ].filter(Boolean) as string[];
  const payout = [
    has(FLAG.bonnetje) && 'Bonnetje',
    has(FLAG.donatie) && 'Doneren',
    has(FLAG.tikkie) && 'Tikkie',
  ].filter(Boolean) as string[];
  return {
    id: `ip-${id}`,
    name,
    address: [street, postcodeCity].filter(Boolean).join(', '),
    lat,
    lng,
    status: simulatedStatus(id),
    crowd: simulatedCrowd(id),
    openingHours: week[todayIndex()] || 'Onbekend',
    reviews: [],
    info: {
      accepts,
      payout,
      hasMachine: has(FLAG.automaat),
      freeAccess: has(FLAG.vrij),
      bulk: has(FLAG.bulk),
      week,
    },
  };
}

function approxMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = (a.lat - b.lat) * 111_000;
  const dLng = (a.lng - b.lng) * 111_000 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
}

/**
 * De voorbeeldreviews uit de demo horen bij verzonnen automaten in Utrecht. We hangen ze aan
 * het echte inleverpunt dat het dichtst bij ligt (binnen 400 m), zodat er iets te lezen is.
 */
function attachDemoReviews(real: Location[]): void {
  for (const demo of demoLocations) {
    let best: Location | null = null;
    let bestM = 400;
    for (const l of real) {
      const m = approxMeters(demo, l);
      if (m < bestM && l.reviews.length === 0) {
        best = l;
        bestM = m;
      }
    }
    if (best) best.reviews = demo.reviews;
  }
}

interface InleverpuntenState {
  locations: Location[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  load: () => void;
}

/** Laadt de inleverpunten één keer. Mislukt het, dan blijven de 8 demo-automaten staan. */
export const useInleverpunten = create<InleverpuntenState>()((set, get) => ({
  locations: demoLocations,
  status: 'idle',
  load: () => {
    if (get().status === 'loading' || get().status === 'ready') return;
    set({ status: 'loading' });
    fetch(`${import.meta.env.BASE_URL}inleverpunten.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Row[]>;
      })
      .then((rows) => {
        const real = rows.map(toLocation);
        attachDemoReviews(real);
        set({ locations: real, status: 'ready' });
      })
      .catch(() => set({ status: 'error' }));
  },
}));
