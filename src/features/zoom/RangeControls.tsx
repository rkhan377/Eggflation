import { monthLabel } from '../../lib/dates';
import type { TimeRange } from './range';

interface Props {
  range: TimeRange;
  onZoom: (factor: number) => void;
  onPreset: (years: number) => void;
  onReset: () => void;
}

export function RangeControls({ range, onZoom, onPreset, onReset }: Props) {
  return (
    <div className="ctl" role="group" aria-label="Timeline zoom">
      <button onClick={() => onZoom(1 / 1.5)} aria-label="Zoom in">+</button>
      <button onClick={() => onZoom(1.5)} aria-label="Zoom out">−</button>
      <button onClick={() => onPreset(1)}>1Y</button>
      <button onClick={() => onPreset(2)}>2Y</button>
      <button onClick={() => onPreset(5)}>5Y</button>
      <button onClick={onReset}>ALL</button>
      <span className="range-label" aria-live="polite">{monthLabel(range[0])} – {monthLabel(range[1])}</span>
    </div>
  );
}
