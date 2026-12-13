/** Vaste "jij bent hier" voor de demo (Utrecht centrum). */
export const USER_POSITION = { lat: 52.0907, lng: 5.1214 };

/** Statiegeld per soort verpakking in euro (blik en kleine fles € 0,15, grote fles vanaf 1 liter € 0,25). */
export const DEPOSIT_VALUES = { can: 0.15, small: 0.15, large: 0.25 } as const;

export const CONTAINER_LABELS = {
  can: 'Blikjes',
  small: 'Kleine flessen',
  large: 'Grote flessen (vanaf 1 liter)',
} as const;

/** 1 punt per 5 cent statiegeld. */
export const CENTS_PER_POINT = 5;

/** Punten voor een bedrag aan statiegeld: 1 punt per 5 cent. */
export function pointsFor(amount: number): number {
  return Math.floor(Math.round(amount * 100) / CENTS_PER_POINT);
}

/** Begintoestand van de demo-gebruiker (Lotte). */
export const INITIAL_USER = {
  name: 'Lotte',
  balance: 3.4,
  points: 430,
  totalItems: 96,
} as const;

/** IBAN dat alleen wordt weergegeven bij uitbetalen (nep). */
export const DEMO_IBAN = 'NL91 ABNA 0417 1643 00';
