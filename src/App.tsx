import { useState } from 'react';
import type { SeriesId, ValueMode } from './domain/types';
import { useSeries } from './hooks/useSeries';
import { usePins } from './hooks/usePins';
import { TimelineChart } from './features/chart/TimelineChart';
import { SeriesToggle } from './features/controls/SeriesToggle';
import { ModeToggle } from './features/controls/ModeToggle';

const ALL_ON: Record<SeriesId, boolean> = { eggs: true, tomatoes: true, cheese: true, 'ground-beef': true, gas: true };

export default function App() {
  const { data, error } = useSeries();
  const pins = usePins();
  const [visible, setVisible] = useState(ALL_ON);
  const [mode, setMode] = useState<ValueMode>('indexed');

  if (error) return <main><p>Could not load data: {error}</p></main>;
  if (!data) return <main><p>Loading…</p></main>;

  const end = new Date().toISOString().slice(0, 10);

  return (
    <main>
      <h1>Eggflation</h1>
      <p className="sub">US average prices, 2020 to present, with dated pins.</p>
      {data.preview && (
        <div className="note"><b>Preview data.</b> Values are approximate placeholders. Run <code>npm run ingest</code> to load real data.</div>
      )}
      <SeriesToggle visible={visible} onToggle={(id) => setVisible((v) => ({ ...v, [id]: !v[id] }))} />
      <ModeToggle mode={mode} onChange={setMode} />
      <TimelineChart series={data.series} pins={pins} visible={visible} mode={mode} range={['2020-01-01', end]} />
      <footer>Sources: BLS Average Price Data and EIA weekly retail gasoline, via FRED. Pins show dates only.</footer>
    </main>
  );
}
