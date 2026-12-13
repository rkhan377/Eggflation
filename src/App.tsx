import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Pin, Selection, SeriesId } from './domain/types';
import { dataEnd } from './domain/compare';
import { START_YEAR } from './config/series.config';
import { useSeries } from './hooks/useSeries';
import { usePins } from './hooks/usePins';
import { customPin, useCustomPins } from './hooks/useCustomPins';
import { iso, parseIso } from './lib/dates';
import { TickerTape } from './features/ticker/TickerTape';
import { TimelineChart, type Highlight } from './features/chart/TimelineChart';
import { SeriesToggle } from './features/controls/SeriesToggle';
import { RangeControls } from './features/zoom/RangeControls';
import { useTimeRange } from './features/zoom/useTimeRange';
import type { TimeRange } from './features/zoom/range';
import { SearchBox } from './features/search/SearchBox';
import { CompareBar } from './features/compare/CompareBar';
import { EventPanel } from './features/panel/EventPanel';

const ALL_ON: Record<SeriesId, boolean> = { eggs: true, tomatoes: true, cheese: true, 'ground-beef': true, gas: true };

export default function App() {
  const { data, error } = useSeries();
  const builtin = usePins();
  const custom = useCustomPins();
  const [visible, setVisible] = useState(ALL_ON);
  const [selection, setSelection] = useState<Selection | null>(null);
  const full = useMemo<TimeRange>(() => [Date.UTC(START_YEAR, 0, 1), Date.now()], []);
  const { range, zoom, pan, preset, reset, reveal } = useTimeRange(full);

  const pins = useMemo(() => [...builtin, ...custom.pins].sort((a, b) => a.date.localeCompare(b.date)), [builtin, custom.pins]);

  const focusPin = useCallback((p: Pin) => { reveal(parseIso(p.date)); setSelection({ kind: 'pin', pin: p }); }, [reveal]);
  const pickDate = useCallback((t: number) => {
    const date = iso(t);
    const ex = pins.find((p) => p.date === date);
    setSelection(ex ? { kind: 'pin', pin: ex } : { kind: 'point', date });
  }, [pins]);
  const saveDate = useCallback((date: string) => { custom.add(date); focusPin(customPin(date)); }, [custom, focusPin]);

  useEffect(() => {
    if (!selection) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelection(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selection]);

  if (error) return <main><p>Could not load data: {error}</p></main>;
  if (!data) return <main><p>Loading…</p></main>;

  const end = dataEnd(data.series);
  const tmp: Pin | null = selection?.kind === 'point' ? { ...customPin(selection.date), id: 'tmp', title: 'Selected date' } : null;
  const highlight: Highlight | null =
    selection?.kind === 'range' ? { a: selection.a, b: selection.b ?? end, range: true }
    : selection?.kind === 'pin' ? { a: parseIso(selection.pin.date), b: end, range: false }
    : selection?.kind === 'point' ? { a: parseIso(selection.date), b: end, range: false }
    : null;
  const selectedPinId = selection?.kind === 'pin' ? selection.pin.id : tmp ? tmp.id : null;

  return (
    <>
      <TickerTape series={data.series} />
      <main>
        <h1>EGGFLATION</h1>
        <p className="sub">US average prices in dollars, 2020 to present. Pins mark dates only.</p>
        {data.preview && <div className="note"><b>Preview data.</b> Prices are approximate placeholders. Run <code>npm run ingest</code> to load real BLS data.</div>}
        <CompareBar full={full} active={selection?.kind === 'range'} onRange={(a, b) => setSelection({ kind: 'range', a, b })} onClear={() => setSelection(null)} />
        <SeriesToggle series={data.series} visible={visible} onToggle={(id) => setVisible((v) => ({ ...v, [id]: !v[id] }))} />
        <RangeControls range={range} onZoom={(f) => zoom(f, 0.5)} onPreset={preset} onReset={reset} />
        <SearchBox pins={pins} full={full} onPickPin={focusPin} onAddDate={(t) => saveDate(iso(t))} />
        <div className="ctl" role="group" aria-label="Events">
          <span className="evl">EVENTS</span>
          {pins.map((p) => <button key={p.id} onClick={() => focusPin(p)}>{p.date} · {p.title}</button>)}
        </div>
        <div className={`layout${selection ? ' open' : ''}`}>
          <TimelineChart
            series={data.series}
            pins={tmp ? [...pins, tmp] : pins}
            visible={visible}
            range={range}
            highlight={highlight}
            selectedPinId={selectedPinId}
            onZoom={zoom}
            onPan={pan}
            onReset={reset}
            onPickPin={(p) => { if (p.id !== 'tmp') focusPin(p); }}
            onPickDate={pickDate}
          />
          {selection && (
            <EventPanel
              selection={selection}
              series={data.series}
              onClose={() => setSelection(null)}
              onRemove={(d) => { custom.remove(d); setSelection(null); }}
              onSave={saveDate}
            />
          )}
        </div>
        <footer>Source: BLS Average Price Data, monthly national averages. Change arrows compare the latest reading with the one before it.</footer>
      </main>
    </>
  );
}
