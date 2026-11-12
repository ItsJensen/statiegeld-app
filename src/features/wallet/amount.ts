import { formatEuro, roundCents } from '../../lib/format';

/**
 * Leest een bedrag dat de gebruiker intypt. Accepteert komma of punt als decimaalteken,
 * een optioneel euroteken en maximaal 2 decimalen. Geeft null bij ongeldige invoer.
 */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[€\s]/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? roundCents(value) : null;
}

/** Zet een bedrag om naar invoertekst met komma, bv. 3.4 -> "3,40". */
export function toInputValue(value: number): string {
  return roundCents(value).toFixed(2).replace('.', ',');
}

export type AmountCheck = { value: number; error?: undefined } | { value?: undefined; error: string };

/** Controleert een ingetypt bedrag tegen het saldo. De foutmelding is voor de gebruiker bedoeld. */
export function checkAmount(raw: string, balance: number): AmountCheck {
  if (raw.trim() === '') return { error: 'Vul een bedrag in.' };
  const value = parseAmount(raw);
  if (value === null) return { error: 'Vul een geldig bedrag in, bijvoorbeeld 2,50.' };
  if (value <= 0) return { error: 'Het bedrag moet hoger zijn dan € 0,00.' };
  if (value > roundCents(balance)) {
    return { error: `Dit is meer dan je saldo van ${formatEuro(balance)}. Kies een lager bedrag.` };
  }
  return { value };
}
