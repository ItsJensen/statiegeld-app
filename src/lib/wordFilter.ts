/**
 * Eenvoudig woordfilter voor reviews. Vangt veelgebruikte Nederlandse en Engelse scheldwoorden,
 * ook met tekens als 1→i, 0→o, 3→e, @→a en herhaalde letters ("kuuut").
 * In een echte app hoort hier ook moderatie achteraf bij (melden van een review).
 */
/** Alleen als heel woord (anders vangen we ook "hoera" of "catering"). */
const EXACT = ['tering', 'lul', 'hoer', 'slet', 'mongool', 'debiel', 'kech', 'eikel', 'sukkel', 'bitch', 'klootzak'];
/** Ook als begin van een samenstelling, zoals "kutautomaat" of "kankerding". */
const PREFIX = ['kut', 'klote', 'kanker', 'tyfus', 'pleuris', 'godver', 'kolere', 'shit', 'fuck'];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/1|!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/4|@/g, 'a')
    .replace(/5|\$/g, 's')
    .replace(/(.)\1+/g, '$1');
}

/** Geeft de gevonden woorden terug (leeg als de tekst in orde is). */
export function findBlockedWords(text: string): string[] {
  const words = normalize(text).split(/[^a-z]+/).filter(Boolean);
  const squash = (w: string) => w.replace(/(.)\1+/g, '$1');
  const exact = EXACT.map(squash);
  const prefix = PREFIX.map(squash);
  return [...new Set(words.filter((w) => exact.includes(w) || prefix.some((p) => w.startsWith(p))))];
}
