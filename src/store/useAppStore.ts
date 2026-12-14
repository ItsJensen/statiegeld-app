import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { charities as seedCharities } from '../data/charities';
import { INITIAL_USER, pointsFor } from '../data/constants';
import { rewards } from '../data/rewards';
import { createInitialTransactions } from '../data/transactions';
import { formatEuro, roundCents } from '../lib/format';
import { variantOf } from './useAbTest';
import type { Charity, DeliveryOption, Redemption, Review, SavingsGoal, Transaction } from '../types';

export type ActionResult = { ok: boolean; error?: string };
export type NewReview = Omit<Review, 'id' | 'date'>;

export interface AppState {
  userName: string;
  balance: number;
  points: number;
  totalItems: number;
  transactions: Transaction[];
  /** Spaardoelen, elk met een eigen potje (los van het saldo). */
  goals: SavingsGoal[];
  /** Ingewisselde beloningen per id, met code en eventueel bezorgkeuze. */
  redemptions: Record<string, Redemption>;
  /** Transacties van voor dit moment worden niet meer getoond in de lijsten (wel meegeteld in statistieken). */
  historyHiddenBefore: string | null;
  /** Reviews die de gebruiker zelf schreef, per inleverpunt-id (nieuwste eerst). */
  reviews: Record<string, Review[]>;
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
  /** Nieuw spaardoel met een leeg potje. */
  addGoal: (name: string, targetAmount: number) => ActionResult & { id?: string };
  updateGoal: (id: string, name: string, targetAmount: number) => ActionResult;
  /** Verwijdert een spaardoel. Wat erin zat, gaat terug naar het saldo. */
  deleteGoal: (id: string) => ActionResult;
  /**
   * Zet geld van het saldo in een spaardoel.
   * A/B-test versie A: een vol doel neemt niet meer aan; de rest gaat naar het volgende doel, en als er
   * geen is, start er vanzelf een nieuw spaardoel. Versie B: alles gaat in het gekozen doel.
   * `message` beschrijft voor de gebruiker waar het geld terecht is gekomen.
   */
  addToGoal: (id: string, amount: number) => ActionResult & { message?: string };
  /** Betaalt geld uit een spaardoel uit naar de (nep)rekening. */
  payoutFromGoal: (id: string, amount: number) => ActionResult;
  /** Wisselt een beloning in met punten. Weigert te weinig punten of een al ingewisselde beloning. */
  redeemReward: (rewardId: string, delivery?: DeliveryOption) => ActionResult & { code?: string };
  /** Verbergt de huidige transactiegeschiedenis in de lijsten. */
  hideHistory: () => void;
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
    goals: [{ id: 'goal-schoenen', name: 'Nieuwe hardloopschoenen', targetAmount: 20, saved: 2 }],
    redemptions: {},
    historyHiddenBefore: null,
    reviews: {},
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
          points: s.points + pointsFor(safeAmount),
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

      addGoal: (name, targetAmount) => {
        const clean = name.trim();
        if (!clean) return { ok: false, error: 'Geef je spaardoel een naam.' };
        if (!(targetAmount > 0)) return { ok: false, error: 'Het doelbedrag moet hoger zijn dan € 0,00.' };
        const id = uid('goal');
        set((s) => ({ goals: [...s.goals, { id, name: clean, targetAmount: roundCents(targetAmount), saved: 0 }] }));
        return { ok: true, id };
      },

      updateGoal: (id, name, targetAmount) => {
        const clean = name.trim();
        if (!clean) return { ok: false, error: 'Geef je spaardoel een naam.' };
        if (!(targetAmount > 0)) return { ok: false, error: 'Het doelbedrag moet hoger zijn dan € 0,00.' };
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, name: clean, targetAmount: roundCents(targetAmount) } : g)),
        }));
        return { ok: true };
      },

      deleteGoal: (id) => {
        const goal = get().goals.find((g) => g.id === id);
        if (!goal) return { ok: false, error: 'Dit spaardoel bestaat niet.' };
        const back = roundCents(goal.saved);
        set((s) => ({
          goals: s.goals.filter((g) => g.id !== id),
          balance: roundCents(s.balance + back),
          transactions:
            back > 0
              ? [
                  {
                    id: uid('tx'),
                    type: 'savings' as const,
                    amount: back,
                    date: new Date().toISOString(),
                    label: `Terug van spaardoel ${goal.name}`,
                  },
                  ...s.transactions,
                ]
              : s.transactions,
        }));
        return { ok: true };
      },

      addToGoal: (id, amount) => {
        const { balance, goals } = get();
        const goal = goals.find((g) => g.id === id);
        if (!goal) return { ok: false, error: 'Dit spaardoel bestaat niet.' };
        const error = validateAmount(amount, balance);
        if (error) return { ok: false, error };
        const safeAmount = roundCents(amount);

        // Verdeel het bedrag over de doelen.
        let next = goals.map((g) => ({ ...g }));
        const parts: { goal: SavingsGoal; amount: number }[] = [];
        let started: SavingsGoal | null = null;

        if (variantOf('goals') === 'B') {
          const target = next.find((g) => g.id === id)!;
          target.saved = roundCents(target.saved + safeAmount);
          parts.push({ goal: target, amount: safeAmount });
        } else {
          let rest = safeAmount;
          const startIndex = next.findIndex((g) => g.id === id);
          const order = [...next.slice(startIndex), ...next.slice(0, startIndex)];
          for (const g of order) {
            if (rest <= 0) break;
            const room = roundCents(Math.max(0, g.targetAmount - g.saved));
            const put = roundCents(Math.min(room, rest));
            if (put > 0) {
              g.saved = roundCents(g.saved + put);
              parts.push({ goal: g, amount: put });
              rest = roundCents(rest - put);
            }
          }
          // Geen ruimte meer, of het gekozen doel is nu vol en er staat niets meer klaar: start een nieuw doel.
          const allFull = next.every((g) => g.saved >= g.targetAmount);
          if (rest > 0 || allFull) {
            started = { id: uid('goal'), name: `${goal.name.replace(/ \(nieuw\)$/, '')} (nieuw)`, targetAmount: goal.targetAmount, saved: rest };
            next = [...next, started];
            if (rest > 0) parts.push({ goal: started, amount: rest });
          }
        }

        const now = new Date().toISOString();
        const txs: Transaction[] = parts.map((p) => ({
          id: uid('tx'),
          type: 'savings',
          amount: -p.amount,
          date: now,
          label: `Naar spaardoel ${p.goal.name}`,
        }));
        set((s) => ({
          balance: roundCents(s.balance - safeAmount),
          goals: next,
          transactions: [...txs.reverse(), ...s.transactions],
        }));

        const reached = parts.find((p) => p.goal.id === id && p.goal.saved >= p.goal.targetAmount);
        let message = `${formatEuro(safeAmount)} staat nu in ${parts[0]?.goal.name ?? goal.name}`;
        if (parts.length === 1 && parts[0].goal.id !== id) message += ` (${goal.name} is al behaald)`;
        if (parts.length > 1) {
          message = `${parts.map((p) => `${formatEuro(p.amount)} naar ${p.goal.name}`).join(', ')}`;
        }
        if (started) message += `. Doel behaald! Nieuw spaardoel gestart: ${started.name}`;
        else if (reached) message += '. Doel behaald!';
        return { ok: true, message };
      },

      payoutFromGoal: (id, amount) => {
        const goal = get().goals.find((g) => g.id === id);
        if (!goal) return { ok: false, error: 'Dit spaardoel bestaat niet.' };
        const raw = validateAmount(amount, goal.saved);
        const error = raw === 'Dit bedrag is hoger dan je saldo.' ? 'Dit bedrag is hoger dan wat er in je spaardoel zit.' : raw;
        if (error) return { ok: false, error };
        const safeAmount = roundCents(amount);
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, saved: roundCents(g.saved - safeAmount) } : g)),
          transactions: [
            {
              id: uid('tx'),
              type: 'payout',
              amount: -safeAmount,
              date: new Date().toISOString(),
              label: `Uitbetaling uit spaardoel ${goal.name}`,
            },
            ...s.transactions,
          ],
        }));
        return { ok: true };
      },

      redeemReward: (rewardId, delivery) => {
        const reward = rewards.find((r) => r.id === rewardId);
        if (!reward) return { ok: false, error: 'Deze beloning bestaat niet.' };
        const { points, redemptions } = get();
        if (redemptions[rewardId]) {
          return { ok: false, error: 'Je hebt deze beloning al ingewisseld.' };
        }
        if (points < reward.costPoints) {
          return { ok: false, error: `Je hebt nog ${reward.costPoints - points} punten tekort.` };
        }
        if (reward.kind === 'shop' && (!delivery || !reward.delivery?.includes(delivery))) {
          return { ok: false, error: 'Kies of je het laat bezorgen of afhaalt.' };
        }
        const code = `SG-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        // Beloning raakt het saldo in euro's niet: bedrag 0, wel zichtbaar in de transactielijst.
        const transaction: Transaction = {
          id: uid('tx'),
          type: 'reward',
          amount: 0,
          date: new Date().toISOString(),
          label: `${reward.kind === 'shop' ? 'Besteld in de shop' : 'Beloning ingewisseld'}: ${reward.title}`,
        };
        set((s) => ({
          points: s.points - reward.costPoints,
          redemptions: { ...s.redemptions, [rewardId]: { code, delivery, date: transaction.date } },
          transactions: [transaction, ...s.transactions],
        }));
        return { ok: true, code };
      },

      hideHistory: () => set({ historyHiddenBefore: new Date().toISOString() }),

      addReview: (locationId, review) => {
        const full: Review = {
          ...review,
          id: uid('rev'),
          date: new Date().toISOString().slice(0, 10),
        };
        set((s) => ({ reviews: { ...s.reviews, [locationId]: [full, ...(s.reviews[locationId] ?? [])] } }));
      },

      // Naam blijft bewaard bij het resetten van de demo.
      resetDemo: () => set((s) => ({ ...createInitialState(), userName: s.userName })),
    }),
    {
      name: 'statiegeld-demo',
      version: 4,
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Partial<AppState> & { locations?: unknown };
        // Tot v3 was er één spaardoel zonder eigen potje en 5 punten per verpakking.
        // Die demodata klopt niet meer: begin opnieuw, maar houd de naam.
        if (version < 3) return { ...createInitialState(), userName: old.userName ?? INITIAL_USER.name };
        // v4: echte inleverpunten; de verzonnen automaten (met reviews) staan niet meer in de opslag.
        const { locations: _dropped, ...rest } = old;
        void _dropped;
        return { ...createInitialState(), ...rest, reviews: {} } as AppState;
      },
      // Alleen data bewaren, geen functies.
      partialize: (s): AppState => ({
        userName: s.userName,
        balance: s.balance,
        points: s.points,
        totalItems: s.totalItems,
        transactions: s.transactions,
        goals: s.goals,
        redemptions: s.redemptions,
        historyHiddenBefore: s.historyHiddenBefore,
        reviews: s.reviews,
        charities: s.charities,
      }),
    },
  ),
);
