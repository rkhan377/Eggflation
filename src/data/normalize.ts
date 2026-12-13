import type { PricePoint } from '../domain/types';

/** One row of a BLS Public Data API response (values arrive as strings). */
export interface BlsDatum {
  year: string;
  period: string; // "M01".."M12", or "M13" = annual average
  value: string; // "-" when not available
}

/**
 * Converts BLS rows to points dated the 1st of each month.
 * - skips annual averages (M13)
 * - skips missing values (shown as gaps, never interpolated)
 * - rounds to cents for display (BLS publishes three decimals)
 */
export function normalizeBlsData(rows: BlsDatum[]): PricePoint[] {
  return rows
    .filter((r) => /^M(0[1-9]|1[0-2])$/.test(r.period) && Number.isFinite(Number(r.value)))
    .map((r) => ({
      date: `${r.year}-${r.period.slice(1)}-01`,
      value: Math.round(Number(r.value) * 100) / 100,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Index a series so its first point = 100. */
export function toIndexed(points: PricePoint[]): PricePoint[] {
  if (points.length === 0) return [];
  const base = points[0].value;
  return points.map((p) => ({ date: p.date, value: (p.value / base) * 100 }));
}
