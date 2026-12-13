import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Pin } from '../domain/types';
import { parseDay } from '../lib/dates';

const KEY = 'eggflation:custom';

export const customPin = (date: string): Pin => ({ id: `custom-${date}`, date, title: 'Custom date', category: 'custom', sourceUrl: '' });

/** User-added dates, remembered in this browser only. */
export function useCustomPins() {
  const [dates, setDates] = useState<string[]>(() => {
    try {
      const a: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(a) ? a.filter((d): d is string => typeof d === 'string' && parseDay(d) !== null) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(dates)); } catch { /* storage unavailable */ }
  }, [dates]);
  const pins = useMemo(() => dates.map(customPin), [dates]);
  const add = useCallback((d: string) => setDates((p) => (p.includes(d) ? p : [...p, d].sort())), []);
  const remove = useCallback((d: string) => setDates((p) => p.filter((x) => x !== d)), []);
  return { pins, add, remove };
}
