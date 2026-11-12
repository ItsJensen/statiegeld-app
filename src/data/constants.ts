/** Vaste "jij bent hier" voor de demo (Utrecht centrum). */
export const USER_POSITION = { lat: 52.0907, lng: 5.1214 };

/** Statiegeld per verpakking in euro. */
export const DEPOSIT_PER_ITEM = 0.15;

/** Punten per ingeleverde verpakking. */
export const POINTS_PER_ITEM = 5;

/** Begintoestand van de demo-gebruiker (Lotte). */
export const INITIAL_USER = {
  name: 'Lotte',
  balance: 3.4,
  points: 430,
  totalItems: 86,
} as const;

/** IBAN dat alleen wordt weergegeven bij uitbetalen (nep). */
export const DEMO_IBAN = 'NL91 ABNA 0417 1643 00';
