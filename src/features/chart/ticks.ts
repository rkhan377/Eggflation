const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEAR_MS = 365.25 * 86_400_000;

export interface Tick { t: number; label: string; }

/** Adaptive x-axis ticks: yearly when zoomed out, down to monthly when zoomed in. */
export function makeTicks(t0: number, t1: number): Tick[] {
  const years = (t1 - t0) / YEAR_MS;
  const step = years > 4 ? 12 : years > 2 ? 6 : years > 1 ? 3 : 1; // months
  const d = new Date(t0);
  let idx = Math.ceil((d.getUTCFullYear() * 12 + d.getUTCMonth()) / step) * step;
  const out: Tick[] = [];
  for (;; idx += step) {
    const y = Math.floor(idx / 12), m = idx % 12, t = Date.UTC(y, m, 1);
    if (t > t1) break;
    if (t >= t0) out.push({ t, label: m === 0 ? String(y) : MONTHS[m] });
  }
  return out;
}

/** "Nice" y-axis values (1, 2, 5 x 10^k) between lo and hi. */
export function niceTicks(lo: number, hi: number, target = 5): number[] {
  const raw = (hi - lo) / target;
  if (!(raw > 0)) return [lo];
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}
