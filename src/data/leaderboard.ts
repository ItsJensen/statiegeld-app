import type { LeaderboardEntry } from '../types';

// Lotte staat op plek 4. De pagina mag haar `items` live uit de store halen en opnieuw sorteren.
export const leaderboard: LeaderboardEntry[] = [
  { id: 'lb-1', name: 'Femke de Vries', items: 214 },
  { id: 'lb-2', name: 'Ruben Bakker', items: 168 },
  { id: 'lb-3', name: 'Amira El Idrissi', items: 121 },
  { id: 'lb-user', name: 'Lotte', items: 86, isUser: true },
  { id: 'lb-5', name: 'Thijs Smit', items: 79 },
  { id: 'lb-6', name: 'Sophie Jansen', items: 64 },
  { id: 'lb-7', name: 'Milan Visser', items: 41 },
  { id: 'lb-8', name: 'Noa Mulder', items: 27 },
];
