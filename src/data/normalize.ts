import type { PricePoint } from '../domain/types';

export interface FredObservation {
  date: string;
  value: string; // "." means missing
}

/** Drops missing observations (shown as gaps, never interpolated) and rounds to cents. */
export function normalizeFredObservations(obs: FredObservation[]): PricePoint[] {
  return obs
    .filter((o) => o.value !== '.' && Number.isFinite(Number(o.value)))
    .map((o) => ({ date: o.date, value: Math.round(Number(o.value) * 100) / 100 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Index a series so its first point = 100. */
export function toIndexed(points: PricePoint[]): PricePoint[] {
  if (points.length === 0) return [];
  const base = points[0].value;
  return points.map((p) => ({ date: p.date, value: (p.value / base) * 100 }));
}
