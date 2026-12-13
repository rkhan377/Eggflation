import type { SeriesId } from '../../domain/types';
import { SERIES_CONFIG } from '../../config/series.config';

interface Props {
  visible: Record<SeriesId, boolean>;
  onToggle: (id: SeriesId) => void;
}

export function SeriesToggle({ visible, onToggle }: Props) {
  return (
    <div className="ctl" role="group" aria-label="Series">
      {SERIES_CONFIG.map((c) => (
        <button key={c.id} aria-pressed={visible[c.id]} onClick={() => onToggle(c.id)}>
          <span className="dot" style={{ background: `var(${c.color})` }} />
          {c.label}
        </button>
      ))}
    </div>
  );
}
