import { useMemo, useState } from 'react';
import type { Pin, Series, SeriesId, ValueMode } from '../../domain/types';
import { toIndexed } from '../../data/normalize';
import { SERIES_CONFIG } from '../../config/series.config';
import { linearScale, parseDate } from './scales';

interface Props {
  series: Series[];
  pins: Pin[];
  visible: Record<SeriesId, boolean>;
  mode: ValueMode;
  range: [string, string];
}

const W = 900, H = 500, M = { l: 52, r: 16, t: 20, b: 32 };

type Tip = { x: number; y: number; html: string } | null;

// Render-only: receives plain data, knows nothing about fetching or config state.
export function TimelineChart({ series, pins, visible, mode, range }: Props) {
  const [tip, setTip] = useState<Tip>(null);
  const t0 = parseDate(range[0]), t1 = parseDate(range[1]);

  const lines = useMemo(
    () =>
      series
        .filter((s) => visible[s.id])
        .map((s) => {
          const pts = s.points.filter((p) => parseDate(p.date) >= t0 && parseDate(p.date) <= t1);
          const shown = mode === 'indexed' ? toIndexed(s.points).filter((p) => pts.some((q) => q.date === p.date)) : pts;
          return { s, shown, raw: pts };
        }),
    [series, visible, mode, t0, t1],
  );

  const vals = lines.flatMap((l) => l.shown.map((p) => p.value));
  const hi = (vals.length ? Math.max(...vals) : 1) * 1.06;
  const lo = mode === 'indexed' && vals.length ? Math.min(100, ...vals) : 0;
  const x = linearScale(t0, t1, M.l, W - M.r);
  const y = linearScale(lo, hi, H - M.b, M.t);
  const years = Array.from({ length: new Date(t1).getUTCFullYear() - new Date(t0).getUTCFullYear() + 1 }, (_, i) => new Date(t0).getUTCFullYear() + i);

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Line chart of US prices over time with event pins" onMouseLeave={() => setTip(null)}>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = lo + ((hi - lo) * i) / 4;
          return (
            <g key={i} className="grid">
              <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} />
              <text x={M.l - 6} y={y(v) + 4} textAnchor="end">{mode === 'indexed' ? Math.round(v) : `$${v.toFixed(1)}`}</text>
            </g>
          );
        })}
        {years.map((yr) => (
          <text key={yr} className="axis" x={x(Date.UTC(yr, 0, 1))} y={H - 10} textAnchor="middle">{yr}</text>
        ))}

        {lines.map(({ s, shown, raw }) => {
          const color = `var(${SERIES_CONFIG.find((c) => c.id === s.id)?.color})`;
          const d = shown.map((p, i) => `${i ? 'L' : 'M'}${x(parseDate(p.date)).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
          return (
            <g key={s.id}>
              <path d={d} fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
              {shown.map((p, i) => (
                <circle
                  key={p.date}
                  cx={x(parseDate(p.date))}
                  cy={y(p.value)}
                  r={s.frequency === 'weekly' ? 0 : 3}
                  fill={color}
                  onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, html: `<b>${s.label}</b><br/>${raw[i].date}: $${raw[i].value.toFixed(2)} ${s.unit}` })}
                />
              ))}
            </g>
          );
        })}

        {pins
          .filter((p) => parseDate(p.date) >= t0 && parseDate(p.date) <= t1)
          .map((p) => {
            const px = x(parseDate(p.date));
            const html = `<b>${p.date}</b><br/>${p.title}<br/>${p.sourceUrl ? `<a href="${p.sourceUrl}" target="_blank" rel="noopener">Source</a>` : '<i>Source pending</i>'}`;
            return (
              <g key={p.id} className="pin" tabIndex={0} onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, html })} onFocus={() => setTip({ x: 0, y: 0, html })}>
                <line x1={px} x2={px} y1={M.t} y2={H - M.b} strokeDasharray="4 3" />
                <rect x={px - 9} y={M.t} width={18} height={H - M.t - M.b} fill="transparent" />
                <circle cx={px} cy={M.t + 6} r={5} />
              </g>
            );
          })}
      </svg>
      {tip && <div className="tip" dangerouslySetInnerHTML={{ __html: tip.html }} />}
    </div>
  );
}
