import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Variant = 'A' | 'B';

/** De drie A/B-tests uit het testplan van de groep. */
export const AB_TESTS = {
  goals: {
    title: 'Spaardoelen instellen',
    A: 'Nieuw spaardoel start vanzelf als het vorige behaald is. Geld dat overblijft gaat naar het volgende doel.',
    B: 'Een behaald spaardoel blijft staan. Je stelt zelf een nieuw spaardoel in.',
  },
  rewards: {
    title: 'Shop en beloningen',
    A: 'Beloningen en shop op één pagina.',
    B: 'Beloningen en shop gescheiden, elk een eigen tabblad.',
  },
  review: {
    title: 'Review',
    A: 'Keuze om een review anoniem of met je naam te plaatsen.',
    B: 'Geen keuze: een review staat altijd met je gebruikersnaam.',
  },
} as const;

export type AbTestId = keyof typeof AB_TESTS;
export const AB_ORDER: AbTestId[] = ['goals', 'rewards', 'review'];

interface AbState {
  variants: Record<AbTestId, Variant>;
  setVariant: (test: AbTestId, variant: Variant) => void;
  setAll: (variant: Variant) => void;
}

const ALL = (v: Variant): Record<AbTestId, Variant> => ({ goals: v, rewards: v, review: v });

/** Losse opslag, zodat "Demo resetten" de gekozen testversie niet terugzet. */
export const useAbTest = create<AbState>()(
  persist(
    (set) => ({
      variants: ALL('A'),
      setVariant: (test, variant) => set((s) => ({ variants: { ...s.variants, [test]: variant } })),
      setAll: (variant) => set({ variants: ALL(variant) }),
    }),
    { name: 'statiegeld-abtest', version: 1 },
  ),
);

/** Leest de versie van één test, ook buiten React (in de store). */
export function variantOf(test: AbTestId): Variant {
  return useAbTest.getState().variants[test];
}

/**
 * Snel instellen via de link, voor de testleider: ?versie=A of ?versie=B zet alles,
 * ?versie=ABA zet de drie tests in de volgorde spaardoelen, shop, review.
 */
export function applyVariantFromUrl(): void {
  const raw = new URLSearchParams(window.location.search).get('versie')?.toUpperCase();
  if (!raw || !/^[AB]{1}$|^[AB]{3}$/.test(raw)) return;
  const { setAll, setVariant } = useAbTest.getState();
  if (raw.length === 1) setAll(raw as Variant);
  else AB_ORDER.forEach((test, i) => setVariant(test, raw[i] as Variant));
}
