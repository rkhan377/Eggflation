import type { Series } from '../../domain/types';
import { usd } from '../../lib/format';

export function TickerTape({ series }: { series: Series[] }) {
  const items = series.map((s) => {
    const n = s.points.length;
    const last = s.points[n - 1].value, prev = s.points[n - 2]?.value ?? last;
    const pct = ((last - prev) / prev) * 100;
    return (
      <span className="ti" key={s.id}>
        <b>{s.symbol}</b>{usd(last)}/{s.perUnit}{' '}
        <span className={pct >= 0 ? 'rise' : 'fall'}>{pct >= 0 ? '▲ +' : '▼ −'}{Math.abs(pct).toFixed(1)}%</span>
      </span>
    );
  });
  // Duplicated for a seamless loop; hidden from assistive tech (the series buttons carry the same info).
  return (
    <div className="tape" aria-hidden="true">
      <div className="track">{items}{items}</div>
    </div>
  );
}
