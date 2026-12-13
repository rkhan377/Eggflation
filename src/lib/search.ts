import type { Pin } from '../domain/types';
import { dayLabel, iso, parseDay, parseIso } from './dates';

export type Option = { k: 'add'; t: number } | { k: 'pin'; pin: Pin } | { k: 'msg'; text: string };

/** Search pinned events by title/date, and offer to add any single date typed in. */
export function searchOptions(q: string, pins: Pin[], full: [number, number]): Option[] {
  const ql = q.trim().toLowerCase();
  if (!ql) return pins.map((pin): Option => ({ k: 'pin', pin }));
  const out: Option[] = [];
  const t = parseDay(q);
  if (t !== null) {
    if (t < full[0] || t > full[1]) out.push({ k: 'msg', text: `Dates run from ${dayLabel(full[0])} to today` });
    else {
      const ex = pins.find((p) => p.date === iso(t));
      out.push(ex ? { k: 'pin', pin: ex } : { k: 'add', t });
    }
  }
  for (const pin of pins) {
    if (out.some((o) => o.k === 'pin' && o.pin.id === pin.id)) continue;
    const hay = `${pin.title} ${pin.date} ${dayLabel(parseIso(pin.date))}`.toLowerCase();
    if (hay.includes(ql)) out.push({ k: 'pin', pin });
  }
  return out.length ? out : [{ k: 'msg', text: 'No matching events. Type a date to add a pin.' }];
}
