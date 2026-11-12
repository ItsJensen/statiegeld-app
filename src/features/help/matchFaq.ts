import type { FaqItem } from '../../types';

/** Zet tekst om naar kleine letters, zonder leestekens, met enkele spaties. */
export function normalizeText(text: string): string {
  return text
    .toLocaleLowerCase('nl-NL')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Telt hoeveel keywords van een item in de (genormaliseerde) vraag voorkomen.
 * Een keyword telt mee als het aan het begin van een woord staat, zodat
 * "blikje" ook "blikjes" vindt en "goed doel" ook "goed doelen".
 */
export function scoreFaqItem(normalizedQuestion: string, item: FaqItem): number {
  const padded = ` ${normalizedQuestion} `;
  let score = 0;
  for (const keyword of item.keywords) {
    const normalizedKeyword = normalizeText(keyword);
    if (normalizedKeyword && padded.includes(` ${normalizedKeyword}`)) {
      score += 1;
    }
  }
  return score;
}

/**
 * Geeft het item met de meeste keywordtreffers, of null als er geen enkele treffer is.
 * Bij gelijke score wint het item dat eerder in de lijst staat.
 */
export function matchFaq(question: string, items: readonly FaqItem[]): FaqItem | null {
  const normalizedQuestion = normalizeText(question);
  if (!normalizedQuestion) return null;

  let best: FaqItem | null = null;
  let bestScore = 0;
  for (const item of items) {
    const score = scoreFaqItem(normalizedQuestion, item);
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}
