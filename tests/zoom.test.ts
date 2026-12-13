import { describe, expect, it } from 'vitest';
import { DAY, MIN_SPAN, clampRange, panRange, presetRange, zoomRange, type TimeRange } from '../src/features/zoom/range';
import { makeTicks } from '../src/features/chart/ticks';

const full: TimeRange = [Date.UTC(2020, 0, 1), Date.UTC(2026, 0, 1)];

describe('zoom/pan math', () => {
  it('zooming in halves the span and keeps the anchor fixed', () => {
    const r = zoomRange(full, 0.5, 0.25, full);
    expect(r[1] - r[0]).toBeCloseTo((full[1] - full[0]) / 2, -2);
    const anchorBefore = full[0] + (full[1] - full[0]) * 0.25;
    const anchorAfter = r[0] + (r[1] - r[0]) * 0.25;
    expect(anchorAfter).toBeCloseTo(anchorBefore, -2);
  });
  it('never zooms out past the full range or in past the minimum span', () => {
    expect(zoomRange(full, 3, 0.5, full)).toEqual(full);
    const tiny = zoomRange([full[0], full[0] + 90 * DAY], 0.01, 0.5, full);
    expect(tiny[1] - tiny[0]).toBe(MIN_SPAN);
  });
  it('pan stays inside the full range', () => {
    const r: TimeRange = [full[0], full[0] + 365 * DAY];
    expect(panRange(r, -999 * DAY, full)[0]).toBe(full[0]);
    expect(panRange(r, 99999 * DAY, full)[1]).toBe(full[1]);
  });
  it('preset ends at the full end', () => {
    const r = presetRange(1, full);
    expect(r[1]).toBe(full[1]);
    expect(clampRange(r[0], r[1], full)).toEqual(r);
  });
});

describe('makeTicks', () => {
  it('uses yearly ticks when zoomed out and monthly when zoomed in', () => {
    const wide = makeTicks(full[0], full[1]);
    expect(wide.every((t) => /^\d{4}$/.test(t.label))).toBe(true);
    const narrow = makeTicks(Date.UTC(2024, 0, 1), Date.UTC(2024, 5, 1));
    expect(narrow.map((t) => t.label)).toEqual(['2024', 'Feb', 'Mar', 'Apr', 'May', 'Jun']);
  });
});
