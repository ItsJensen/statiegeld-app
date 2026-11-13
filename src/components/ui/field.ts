import { cn } from '../../lib/cn';

/**
 * Gedeelde veldstijl: `fill`-achtergrond, geen rand, radius 14. Focus: ring van 2 px in
 * accent-700. Fout: zet `aria-invalid` op het veld (ring in danger-700) en toon ook tekst.
 */
const fieldBase = cn(
  'block w-full rounded-field bg-fill px-4 text-[17px] text-ink placeholder:text-muted',
  'ring-2 ring-transparent outline-none transition-shadow duration-150',
  'focus:ring-accent-700 aria-invalid:ring-danger-700',
  'disabled:cursor-not-allowed disabled:text-muted',
);

/** Klassen voor <input> en <select> (hoogte 52 px). */
export const inputClassName = cn(fieldBase, 'h-13');

/** Klassen voor <textarea> (meerdere regels). */
export const textareaClassName = cn(fieldBase, 'min-h-28 py-3.5');
