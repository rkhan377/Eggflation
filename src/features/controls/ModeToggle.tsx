import type { ValueMode } from '../../domain/types';

interface Props {
  mode: ValueMode;
  onChange: (m: ValueMode) => void;
}

export function ModeToggle({ mode, onChange }: Props) {
  return (
    <div className="ctl" role="group" aria-label="Value mode">
      <button aria-pressed={mode === 'indexed'} onClick={() => onChange('indexed')}>Indexed (start = 100)</button>
      <button aria-pressed={mode === 'actual'} onClick={() => onChange('actual')}>Actual prices</button>
    </div>
  );
}
