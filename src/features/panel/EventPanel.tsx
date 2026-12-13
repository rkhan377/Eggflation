import { compare, type Row } from '../../domain/compare';
import { colorOf } from '../../config/series.config';
import type { Selection, Series } from '../../domain/types';
import { dayLabel, monthLabel, parseIso } from '../../lib/dates';
import { usd } from '../../lib/format';

interface Props {
  selection: Selection;
  series: Series[];
  onClose: () => void;
  onRemove: (date: string) => void;
  onSave: (date: string) => void;
}

function RowView({ r, startLabel, endLabel }: { r: Row; startLabel: string; endLabel: string }) {
  const u = `/${r.series.perUnit}`;
  const rise = (r.change ?? 0) >= 0;
  return (
    <div className="row">
      <div className="rh"><span className="dot" style={{ background: colorOf(r.series.id) }} /><b>{r.series.symbol}</b></div>
      <div className="rv"><span>{startLabel}{r.a && ` (${monthLabel(parseIso(r.a.date))})`}</span><span>{r.a ? usd(r.a.value) + u : 'No reading yet'}</span></div>
      <div className="rv"><span>{endLabel}{r.b && ` (${monthLabel(parseIso(r.b.date))})`}</span><span>{r.b ? usd(r.b.value) + u : 'No reading yet'}</span></div>
      {r.status === 'changed' ? (
        <div className={`rc ${rise ? 'rise' : 'fall'}`}>{rise ? '▲ +' : '▼ −'}{usd(Math.abs(r.change!))} ({rise ? '+' : '−'}{Math.abs(r.pct!).toFixed(1)}%)</div>
      ) : (
        <div className="rc mu">{r.status === 'same' ? 'Same reading at both dates' : 'No comparison yet'}</div>
      )}
    </div>
  );
}

export function EventPanel({ selection, series, onClose, onRemove, onSave }: Props) {
  let title: string, dateText: string, tA: number, tB: number | null, startLabel: string, endLabel: string, extra: React.ReactNode = null;

  if (selection.kind === 'range') {
    title = 'Compare dates';
    dateText = `${dayLabel(selection.a)} → ${selection.b === null ? 'latest reading' : dayLabel(selection.b)}`;
    tA = selection.a; tB = selection.b;
    startLabel = 'At start'; endLabel = selection.b === null ? 'Latest' : 'At end';
  } else {
    const date = selection.kind === 'pin' ? selection.pin.date : selection.date;
    tA = parseIso(date); tB = null; dateText = date; endLabel = 'Latest';
    if (selection.kind === 'point') {
      title = 'Selected date'; startLabel = 'At date';
      extra = <><i className="mu">Selected on chart</i><button onClick={() => onSave(date)}>Pin this date</button></>;
    } else if (selection.pin.category === 'custom') {
      title = selection.pin.title; startLabel = 'At date';
      extra = <><i className="mu">Added by you</i><button onClick={() => onRemove(date)}>Remove</button></>;
    } else {
      title = selection.pin.title; startLabel = 'At event';
      extra = selection.pin.sourceUrl ? <a href={selection.pin.sourceUrl} target="_blank" rel="noopener noreferrer">Source</a> : <i className="mu">Source pending</i>;
    }
  }

  return (
    <aside id="panel" aria-label="Price changes">
      <div className="ph">
        <div><span className="d">{dateText}</span><h2>{title}</h2>{extra}</div>
        <button onClick={onClose} aria-label="Close panel" autoFocus>✕</button>
      </div>
      {compare(series, tA, tB).map((r) => <RowView key={r.series.id} r={r} startLabel={startLabel} endLabel={endLabel} />)}
      <p className="pnote">Each price is the latest monthly reading on or before the date. Latest = most recent reported reading.</p>
    </aside>
  );
}
