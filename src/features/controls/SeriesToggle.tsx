import type { Series, SeriesId } from '../../domain/types';
import { colorOf } from '../../config/series.config';
import { usd } from '../../lib/format';

interface Props {
  series: Series[];
  visible: Record<SeriesId, boolean>;
  onToggle: (id: SeriesId) => void;
}

export function SeriesToggle({ series, visible, onToggle }: Props) {
  return (
    <div className="ctl" role="group" aria-label="Series">
      {series.map((s) => (
        <button key={s.id} title={s.label} aria-pressed={visible[s.id]} onClick={() => onToggle(s.id)}>
          <span className="dot" style={{ background: colorOf(s.id) }} />
          {s.symbol} {usd(s.points[s.points.length - 1].value)}/{s.perUnit}
        </button>
      ))}
    </div>
  );
}
