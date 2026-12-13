import { useMemo, useState } from 'react';
import type { Pin } from '../../domain/types';
import { dayLabel, parseIso } from '../../lib/dates';
import { searchOptions, type Option } from '../../lib/search';

interface Props {
  pins: Pin[];
  full: [number, number];
  onPickPin: (p: Pin) => void;
  onAddDate: (t: number) => void;
}

export function SearchBox({ pins, full, onPickPin, onAddDate }: Props) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const opts = useMemo(() => searchOptions(q, pins, full), [q, pins, full]);
  const selectable = opts.map((o, i) => (o.k === 'msg' ? -1 : i)).filter((i) => i >= 0);

  const choose = (o: Option | undefined) => {
    if (!o || o.k === 'msg') return;
    setOpen(false);
    setQ('');
    if (o.k === 'add') onAddDate(o.t);
    else onPickPin(o.pin);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      if (!selectable.length) return;
      const pos = selectable.indexOf(hi);
      setHi(selectable[(pos + (e.key === 'ArrowDown' ? 1 : selectable.length - 1)) % selectable.length]);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(opts[hi >= 0 ? hi : selectable[0]]);
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="srch">
      <input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls="search-list"
        aria-autocomplete="list"
        aria-label="Search events or enter a date"
        placeholder="Search events or enter a date (2024-03-05, Mar 5 2024)"
        autoComplete="off"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(-1); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul id="search-list" role="listbox">
          {opts.map((o, i) =>
            o.k === 'msg' ? (
              <li key={i} className="msg" role="presentation">{o.text}</li>
            ) : (
              <li key={i} role="option" aria-selected={i === (hi >= 0 ? hi : selectable[0])} onMouseDown={(e) => { e.preventDefault(); choose(o); }}>
                {o.k === 'add' ? <span>+ Add pin for {dayLabel(o.t)}</span> : <><span>{o.pin.title}</span><span className="t">{dayLabel(parseIso(o.pin.date))}</span></>}
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
