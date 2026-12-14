import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Welke kaartgegevens de app gebruikt:
 * - 'live': de 4.714 echte inleverpunten van Statiegeld Nederland en je echte locatie.
 * - 'test': de 8 vaste demo-automaten in Utrecht en een vaste locatie (Utrecht centrum),
 *   zodat elke testpersoon precies hetzelfde ziet.
 */
export type DataMode = 'live' | 'test';

interface DataModeState {
  mode: DataMode;
  setMode: (mode: DataMode) => void;
}

export const useDataMode = create<DataModeState>()(
  persist((set) => ({ mode: 'live', setMode: (mode) => set({ mode }) }), { name: 'statiegeld-gegevens' }),
);

/** Link-snelkoppeling: ?data=test of ?data=live. */
export function applyDataModeFromUrl(): void {
  if (typeof window === 'undefined') return;
  const value = new URLSearchParams(window.location.search).get('data');
  if (value === 'test' || value === 'live') useDataMode.getState().setMode(value);
}
