import { useEffect, useState } from 'react';
import { dayLabel, iso, parseDay } from '../../lib/dates';

interface Props {
  full: [number, number];
  active: boolean; // a range comparison is currently selected
  onRange: (a: number, b: number | null) => void;
  onClear: () => void;
}

/** Start date + optional end date (blank = latest reading). */
export function CompareBar({ full, active, onRange, onClear }: Props) {
  const [s, setS] = useState('');
  const [e, setE] = useState('');
  const [msg, setMsg] = useState('');

  // Selecting something else (or closing the panel) clears the fields.
  useEffect(() => {
    if (!active) { setS(''); setE(''); setMsg(''); }
  }, [active]);

  const apply = (sv: string, ev: string) => {
    setS(sv); setE(ev); setMsg('');
    const a = sv ? parseDay(sv) : null;
    const b = ev ? parseDay(ev) : null;
    if (a === null) { if (active) onClear(); return; }
    if (a < full[0] || a > full[1] || (b !== null && (b < full[0] || b > full[1]))) return setMsg(`Dates run from ${dayLabel(full[0])} to today`);
    if (b !== null && a > b) return setMsg('Start date must be on or before the end date');
    onRange(a, b);
  };

  const min = iso(full[0]), max = iso(full[1]);
  return (
    <div className="ctl cmpbar" role="group" aria-label="Compare two dates">
      <span className="evl">COMPARE</span>
      <label>Start <input type="date" min={min} max={max} value={s} onChange={(ev) => apply(ev.target.value, e)} /></label>
      <label>End <span className="mu">(optional)</span> <input type="date" min={min} max={max} value={e} title="Leave blank to compare with the latest reading" onChange={(ev) => apply(s, ev.target.value)} /></label>
      <button onClick={() => (active ? onClear() : (setS(''), setE(''), setMsg('')))}>Clear</button>
      <span className="mu" role="status">{msg}</span>
    </div>
  );
}
