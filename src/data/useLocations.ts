import { useEffect, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { Location } from '../types';
import { useDataMode } from '../store/useDataMode';
import { useInleverpunten } from './inleverpunten';
import { locations as demoLocations } from './locations';

/** Alle inleverpunten, met de eigen reviews van de gebruiker erbij. Start het laden bij eerste gebruik. */
export function useLocations(): Location[] {
  const test = useDataMode((s) => s.mode === 'test');
  const real = useInleverpunten((s) => s.locations);
  const base = test ? demoLocations : real;
  const load = useInleverpunten((s) => s.load);
  const own = useAppStore((s) => s.reviews);

  useEffect(() => {
    load();
  }, [load]);

  return useMemo(() => {
    const ids = Object.keys(own);
    if (ids.length === 0) return base;
    return base.map((l) => (own[l.id] ? { ...l, reviews: [...own[l.id], ...l.reviews] } : l));
  }, [base, own]);
}
