import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { charities as seedCharities } from '../data/charities';
import { INITIAL_USER, POINTS_PER_ITEM } from '../data/constants';
import { locations as seedLocations } from '../data/locations';
import { rewards } from '../data/rewards';
import { createInitialTransactions } from '../data/transactions';
import { roundCents } from '../lib/format';
import type { Charity, Location, Review, SavingsGoal, Transaction } from '../types';

export type ActionResult = { ok: boolean; error?: string };
export type NewReview = Omit<Review, 'id' | 'date'>;

export interface AppState {
  userName: string;
  balance: number;
  points: number;
  totalItems: number;
  transactions: Transaction[];
  savingsGoal: SavingsGoal | null;
  redeemedRewardIds: string[];
  locations: Location[];
  charities: Charity[];
}

export interface AppActions {
  /** Schrijft statiegeld bij: saldo, punten, verpakkingen en een transactie. */
  addDeposit: (items: number, amount: number, locationName: string) => void;
  /** Doneert aan een goed doel. Weigert bedragen <= 0 en boven het saldo. */
  donate: (charityId: string, amount: number) => ActionResult;
  /** Betaalt uit naar de (nep)rekening. Weigert bedragen <= 0 en boven het saldo. */
  payout: (amount: number) => ActionResult;
  /** Zet de naam van de gebruiker (bijgesneden, max. 30 tekens). Lege naam wordt geweigerd. */
  setUserName: (name: string) => ActionResult;
  setSavingsGoal: (goal: SavingsGoal | null) => void;
  /** Wisselt een beloning in met punten. Weigert te weinig punten of een al ingewisselde beloning. */
  redeemReward: (rewardId: string) => ActionResult;
  /** Voegt een review toe (nieuwste bovenaan). id en datum worden gegenereerd. */
  addReview: (locationId: string, review: NewReview) => void;
  /** Zet alles terug naar de startdata. */
  resetDemo: () => void;
}

export type AppStore = AppState & AppActions;

function createInitialState(): AppState {
  return {
    userName: INITIAL_USER.name,
    balance: INITIAL_USER.balance,
    points: INITIAL_USER.points,
    totalItems: INITIAL_USER.totalItems,
    transactions: createInitialTransactions(),
    savingsGoal: { name: 'Nieuwe hardloopschoenen', targetAmount: 20 },
    redeemedRewardIds: [],
    locations: structuredClone(seedLocations),
    charities: structuredClone(seedCharities),
  };
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function validateAmount(amount: number, balance: number): string | undefined {
  if (!Number.isFinite(amount) || roundCents(amount) <= 0) {
    return 'Vul een bedrag in dat groter is dan € 0,00.';
  }
  if (roundCents(amount) > roundCents(balance)) {
    return 'Dit bedrag is hoger dan je saldo.';
  }
  return undefined;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      addDeposit: (items, amount, locationName) => {
        const safeItems = Math.max(0, Math.floor(items));
        const safeAmount = roundCents(amount);
        if (safeItems <= 0 || safeAmount <= 0) return;
        const transaction: Transaction = {
          id: uid('tx'),
          type: 'deposit',
          amount: safeAmount,
          date: new Date().toISOString(),
          label: `Inleveren bij ${locationName}`,
          items: safeItems,
        };
        set((s) => ({
          balance: roundCents(s.balance + safeAmount),
          points: s.points + safeItems * POINTS_PER_ITEM,
          totalItems: s.totalItems + safeItems,
          transactions: [transaction, ...s.transactions],
        }));
      },

      donate: (charityId, amount) => {
        const { balance, charities } = get();
        const charity = charities.find((c) => c.id === charityId);
        if (!charity) return { ok: false, error: 'Dit goede doel bestaat niet.' };
        const error = validateAmount(amount, balance);
        if (error) return { ok: false, error };
        const safeAmount = roundCents(amount);
        const transaction: Transaction = {
          id: uid('tx'),
          type: 'donation',
          amount: -safeAmount,
          date: new Date().toISOString(),
          label: `Donatie aan ${charity.name}`,
        };
        set((s) => ({
          balance: roundCents(s.balance - safeAmount),
          transactions: [transaction, ...s.transactions],
          charities: s.charities.map((c) =>
            c.id === charityId ? { ...c, raisedAmount: roundCents(c.raisedAmount + safeAmount) } : c,
          ),
        }));
        return { ok: true };
      },

      payout: (amount) => {
        const error = validateAmount(amount, get().balance);
        if (error) return { ok: false, error };
        const safeAmount = roundCents(amount);
        const transaction: Transaction = {
          id: uid('tx'),
          type: 'payout',
          amount: -safeAmount,
          date: new Date().toISOString(),
          label: 'Uitbetaling naar je rekening',
        };
        set((s) => ({
          balance: roundCents(s.balance - safeAmount),
          transactions: [transaction, ...s.transactions],
        }));
        return { ok: true };
      },

      setUserName: (name) => {
        const clean = name.trim().replace(/\s+/g, ' ').slice(0, 30);
        if (!clean) return { ok: false, error: 'Vul je naam in.' };
        set({ userName: clean });
        return { ok: true };
      },

      setSavingsGoal: (goal) => set({ savingsGoal: goal }),

      redeemReward: (rewardId) => {
        const reward = rewards.find((r) => r.id === rewardId);
        if (!reward) return { ok: false, error: 'Deze beloning bestaat niet.' };
        const { points, redeemedRewardIds } = get();
        if (redeemedRewardIds.includes(rewardId)) {
          return { ok: false, error: 'Je hebt deze beloning al ingewisseld.' };
        }
        if (points < reward.costPoints) {
          return { ok: false, error: `Je hebt nog ${reward.costPoints - points} punten tekort.` };
        }
        // Beloning raakt het saldo in euro's niet: bedrag 0, wel zichtbaar in de transactielijst.
        const transaction: Transaction = {
          id: uid('tx'),
          type: 'reward',
          amount: 0,
          date: new Date().toISOString(),
          label: `Beloning ingewisseld: ${reward.title}`,
        };
        set((s) => ({
          points: s.points - reward.costPoints,
          redeemedRewardIds: [...s.redeemedRewardIds, rewardId],
          transactions: [transaction, ...s.transactions],
        }));
        return { ok: true };
      },

      addReview: (locationId, review) => {
        const full: Review = {
          ...review,
          id: uid('rev'),
          date: new Date().toISOString().slice(0, 10),
        };
        set((s) => ({
          locations: s.locations.map((l) =>
            l.id === locationId ? { ...l, reviews: [full, ...l.reviews] } : l,
          ),
        }));
      },

      // Naam blijft bewaard bij het resetten van de demo.
      resetDemo: () => set((s) => ({ ...createInitialState(), userName: s.userName })),
    }),
    {
      name: 'statiegeld-demo',
      version: 2,
      // v1 had nog geen naam: vul aan met de standaardnaam.
      migrate: (persisted) => ({ userName: INITIAL_USER.name, ...(persisted as Partial<AppState>) }) as AppState,
      // Alleen data bewaren, geen functies.
      partialize: (s): AppState => ({
        userName: s.userName,
        balance: s.balance,
        points: s.points,
        totalItems: s.totalItems,
        transactions: s.transactions,
        savingsGoal: s.savingsGoal,
        redeemedRewardIds: s.redeemedRewardIds,
        locations: s.locations,
        charities: s.charities,
      }),
    },
  ),
);
