// Pure time-range math (testable, no React). All values are epoch milliseconds.
export type TimeRange = [number, number];

export const DAY = 86_400_000;
export const MIN_SPAN = 60 * DAY;

/** Keep a window inside the full range and within [MIN_SPAN, full span]. */
export function clampRange(start: number, end: number, full: TimeRange, minSpan = MIN_SPAN): TimeRange {
  const span = Math.min(Math.max(end - start, minSpan), full[1] - full[0]);
  let s = start;
  if (s < full[0]) s = full[0];
  if (s + span > full[1]) s = full[1] - span;
  return [s, s + span];
}

/** factor < 1 zooms in, > 1 zooms out. anchor (0..1) is the point that stays fixed under the cursor. */
export function zoomRange(r: TimeRange, factor: number, anchor: number, full: TimeRange): TimeRange {
  const span = r[1] - r[0];
  const next = span * factor;
  const focus = r[0] + span * anchor;
  const s = focus - next * anchor;
  return clampRange(s, s + next, full);
}

export function panRange(r: TimeRange, deltaMs: number, full: TimeRange): TimeRange {
  return clampRange(r[0] + deltaMs, r[1] + deltaMs, full);
}

/** Last `years` ending at the full range's end. */
export function presetRange(years: number, full: TimeRange): TimeRange {
  return clampRange(full[1] - years * 365.25 * DAY, full[1], full);
}
