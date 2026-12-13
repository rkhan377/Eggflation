export const DAY = 86_400_000;

const MON: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

function mk(y: number, mo: number, d: number): number | null {
  const t = Date.UTC(y, mo, d);
  const x = new Date(t);
  return x.getUTCFullYear() === y && x.getUTCMonth() === mo && x.getUTCDate() === d ? t : null;
}

/** One calendar day as UTC ms. Accepts 2024-03-05, 3/5/2024, "Mar 5 2024", "March 5, 2024", "5 Mar 2024". */
export function parseDay(input: string): number | null {
  const s = input.trim();
  let a: RegExpMatchArray | null;
  if ((a = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return mk(+a[1], +a[2] - 1, +a[3]);
  if ((a = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) return mk(+a[3], +a[1] - 1, +a[2]);
  if ((a = s.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/i))) {
    const n = MON[a[1].toLowerCase()];
    return n === undefined ? null : mk(+a[3], n, +a[2]);
  }
  if ((a = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})$/i))) {
    const n = MON[a[2].toLowerCase()];
    return n === undefined ? null : mk(+a[3], n, +a[1]);
  }
  return null;
}

export const parseIso = (s: string) => Date.parse(s);
export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const dayLabel = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const monthLabel = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
