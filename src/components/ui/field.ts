import { cn } from '../../lib/cn';

/**
 * Gedeelde veldstijl: `fill`-achtergrond, geen rand, radius 14. Focus: ring van 2 px in
 * accent-700. Fout: zet `aria-invalid` op het veld (ring in danger-700) en toon ook tekst.
 * Hoogte, tekstgrootte en horizontale padding zitten in de varianten hieronder.
 */
const fieldBase = cn(
  'block w-full rounded-field bg-fill text-ink placeholder:text-muted',
  'ring-2 ring-transparent outline-none transition-shadow duration-150',
  'focus:ring-accent-700 aria-invalid:ring-danger-700',
  'disabled:cursor-not-allowed disabled:text-muted',
);

/** Klassen voor <input> en <select> (hoogte 52 px). */
export const inputClassName = cn(fieldBase, 'h-13 px-4 text-[17px]');

/** Bedragveld (52 px) met ruimte links voor een €-teken dat erboven staat. */
export const amountInputClassName = cn(fieldBase, 'h-13 pr-4 pl-9 text-[17px] tabular-nums');

/** Groot bedragveld (64 px, 32 px vet) voor het hoofdbedrag van een scherm, met ruimte voor het €-teken. */
export const amountInputLargeClassName = cn(fieldBase, 'h-16 pr-4 pl-12 text-[32px] font-bold tabular-nums');

/** Klassen voor <textarea> (meerdere regels). */
export const textareaClassName = cn(fieldBase, 'min-h-28 px-4 py-3.5 text-[17px]');
