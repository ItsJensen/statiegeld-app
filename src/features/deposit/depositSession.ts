import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEPOSIT_VALUES, pointsFor } from '../../data/constants';
import type { ContainerType } from '../../types';
import { roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';

export const REJECT_REASON = 'Blikje met deuk';

export interface DepositSession {
  id: string;
  locationId: string;
  locationName: string;
  /**
   * Verborgen inhoud van de 'tas' (8-16 verpakkingen, inclusief geweigerde). Alleen voor de simulatie:
   * de gebruiker ziet niet hoeveel er nog komt, net als bij een echte automaat.
   */
  bag: ContainerType[];
  /** Geaccepteerde verpakkingen per soort. */
  counts: Record<ContainerType, number>;
  /** Posities (0-gebaseerd) van verpakkingen die de automaat weigert. */
  rejectedAt: number[];
  /** Aantal verwerkte verpakkingen (geaccepteerd + geweigerd). */
  processed: number;
  accepted: number;
  /** Reden per geweigerde verpakking. */
  rejected: string[];
  /** 'active' = bezig; 'done' = afgerond en (indien mogelijk) bijgeschreven. */
  phase: 'active' | 'done';
  /** Alleen gevuld bij phase 'done'. */
  amount: number;
  balanceAfter: number;
  points: number;
}

interface DepositSessionStore {
  session: DepositSession | null;
  startSession: (location: { id: string; name: string }) => void;
  tick: () => void;
  /**
   * Rondt de sessie af en schrijft bij. Idempotent: de fase wordt synchroon op 'done' gezet
   * voor addDeposit wordt aangeroepen, dus StrictMode, dubbele klikken of een tweede aanroep
   * (timer + knop) kunnen nooit twee keer bijschrijven.
   */
  finish: () => void;
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function planRejections(total: number): number[] {
  const wanted = randomInt(1, 2);
  const positions = new Set<number>();
  // Niet de eerste verpakking, zodat er altijd direct iets meetelt.
  while (positions.size < wanted) positions.add(randomInt(1, total - 1));
  return [...positions].sort((a, b) => a - b);
}

/** Statiegeld van de geaccepteerde verpakkingen tot nu toe. */
export function sessionAmount(s: Pick<DepositSession, 'counts'>): number {
  return roundCents(
    s.counts.can * DEPOSIT_VALUES.can + s.counts.small * DEPOSIT_VALUES.small + s.counts.large * DEPOSIT_VALUES.large,
  );
}

export const useDepositSession = create<DepositSessionStore>()(
  persist(
    (set, get) => ({
      session: null,

      startSession: (location) => {
        const total = randomInt(8, 16);
        const types: ContainerType[] = ['can', 'can', 'small', 'large'];
        const bag = Array.from({ length: total }, () => types[randomInt(0, types.length - 1)]);
        set({
          session: {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            locationId: location.id,
            locationName: location.name,
            bag,
            counts: { can: 0, small: 0, large: 0 },
            rejectedAt: planRejections(total),
            processed: 0,
            accepted: 0,
            rejected: [],
            phase: 'active',
            amount: 0,
            balanceAfter: 0,
            points: 0,
          },
        });
      },

      tick: () => {
        const s = get().session;
        if (!s || s.phase !== 'active' || s.processed >= s.bag.length) return;
        const isRejected = s.rejectedAt.includes(s.processed);
        const type = s.bag[s.processed];
        set({
          session: {
            ...s,
            counts: isRejected ? s.counts : { ...s.counts, [type]: s.counts[type] + 1 },
            processed: s.processed + 1,
            accepted: isRejected ? s.accepted : s.accepted + 1,
            rejected: isRejected ? [...s.rejected, REJECT_REASON] : s.rejected,
          },
        });
      },

      finish: () => {
        const s = get().session;
        if (!s || s.phase !== 'active') return;
        const amount = sessionAmount(s);
        const points = pointsFor(amount);
        // Eerst de fase vastzetten (synchroon), dan pas bijschrijven.
        set({ session: { ...s, phase: 'done', amount, points } });
        if (s.accepted > 0) {
          useAppStore.getState().addDeposit(s.accepted, amount, s.locationName);
        }
        const balanceAfter = useAppStore.getState().balance;
        const current = get().session;
        if (current) set({ session: { ...current, balanceAfter } });
      },
    }),
    {
      name: 'statiegeld-deposit-session-v2',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
