import type { PricePoint, Series } from './types';
import { parseIso } from '../lib/dates';

/** Latest reading on or before t (points must be sorted ascending). */
export function asOf(points: PricePoint[], t: number): PricePoint | undefined {
  let q: PricePoint | undefined;
  for (const p of points) {
    if (parseIso(p.date) <= t) q = p;
    else break;
  }
  return q;
}

export interface Row {
  series: Series;
  a?: PricePoint;
  b?: PricePoint;
  change?: number;
  pct?: number;
  status: 'changed' | 'same' | 'none';
}

/** Compare each series at ta with its reading at tb (null = most recent reading). */
export function compare(series: Series[], ta: number, tb: number | null): Row[] {
  return series.map((s) => {
    const a = asOf(s.points, ta);
    const b = tb === null ? s.points[s.points.length - 1] : asOf(s.points, tb);
    if (!a || !b) return { series: s, a, b, status: 'none' as const };
    if (parseIso(b.date) <= parseIso(a.date)) return { series: s, a, b, status: 'same' as const };
    return { series: s, a, b, change: b.value - a.value, pct: ((b.value - a.value) / a.value) * 100, status: 'changed' as const };
  });
}

/** Date of the newest reading across all series. */
export function dataEnd(series: Series[]): number {
  return Math.max(...series.map((s) => parseIso(s.points[s.points.length - 1].date)));
}
