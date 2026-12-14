import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { USER_POSITION } from '../data/constants';
import { useDataMode } from '../store/useDataMode';

export type PositionStatus = 'idle' | 'asking' | 'granted' | 'denied' | 'unavailable';

interface UserPositionState {
  /** Huidige positie; zonder toestemming Utrecht centrum. */
  pos: { lat: number; lng: number };
  /** 'gps' = echte locatie van het toestel, 'default' = Utrecht centrum. */
  source: 'gps' | 'default';
  status: PositionStatus;
  /** Eerder toestemming gegeven: dan vragen we bij het openen direct opnieuw. */
  consent: boolean;
  /** De pop-up bij het opstarten is al een keer beantwoord (delen of niet nu). */
  asked: boolean;
  markAsked: () => void;
  /** Vraagt de echte locatie op (de browser toont de toestemmingsvraag). */
  request: () => void;
}

export const useUserPosition = create<UserPositionState>()(
  persist(
    (set, get) => ({
      pos: USER_POSITION,
      source: 'default',
      status: 'idle',
      consent: false,
      asked: false,
      markAsked: () => set({ asked: true }),
      request: () => {
        if (get().status === 'asking') return;
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
          set({ status: 'unavailable' });
          return;
        }
        set({ status: 'asking' });
        navigator.geolocation.getCurrentPosition(
          (p) =>
            set({
              pos: { lat: p.coords.latitude, lng: p.coords.longitude },
              source: 'gps',
              status: 'granted',
              consent: true,
            }),
          (err) =>
            set({
              status: err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable',
              consent: err.code === err.PERMISSION_DENIED ? false : get().consent,
            }),
          { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
        );
      },
    }),
    {
      name: 'statiegeld-locatie',
      // Alleen de toestemming bewaren, niet de positie zelf (privacy).
      partialize: (s) => ({ consent: s.consent, asked: s.asked }),
    },
  ),
);

/** Positie die de app gebruikt: in de testmodus altijd de vaste locatie (Utrecht centrum). */
export function useEffectivePosition(): { lat: number; lng: number } {
  const test = useDataMode((s) => s.mode === 'test');
  const pos = useUserPosition((s) => s.pos);
  return test ? USER_POSITION : pos;
}
