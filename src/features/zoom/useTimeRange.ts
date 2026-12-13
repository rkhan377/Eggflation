import { useCallback, useState } from 'react';
import { clampRange, panRange, presetRange, zoomRange, type TimeRange } from './range';

export function useTimeRange(full: TimeRange) {
  const [range, setRange] = useState<TimeRange>(full);
  const zoom = useCallback((factor: number, anchor = 0.5) => setRange((r) => zoomRange(r, factor, anchor, full)), [full]);
  const pan = useCallback((deltaMs: number) => setRange((r) => panRange(r, deltaMs, full)), [full]);
  const preset = useCallback((years: number) => setRange(presetRange(years, full)), [full]);
  const reset = useCallback(() => setRange(full), [full]);
  /** Keep the current zoom level but recenter on t if it is out of view. */
  const reveal = useCallback(
    (t: number) => setRange((r) => (t >= r[0] && t <= r[1] ? r : clampRange(t - (r[1] - r[0]) / 2, t + (r[1] - r[0]) / 2, full))),
    [full],
  );
  return { range, zoom, pan, preset, reset, reveal };
}
