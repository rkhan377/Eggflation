import { useEffect, useMemo, useRef, useState } from 'react';
import type { Pin, Series, SeriesId } from '../../domain/types';
import { asOf } from '../../domain/compare';
import { colorOf } from '../../config/series.config';
import { DAY, dayLabel, monthLabel, parseIso } from '../../lib/dates';
import { usd } from '../../lib/format';
import type { TimeRange } from '../zoom/range';
import { linearScale } from './scales';
import { makeTicks, niceTicks } from './ticks';

export interface Highlight { a: number; b: number; range: boolean; }

interface Props {
  series: Series[];
  pins: Pin[];
  visible: Record<SeriesId, boolean>;
  range: TimeRange;
  highlight: Highlight | null;
  selectedPinId: string | null;
  onZoom: (factor: number, anchor: number) => void;
  onPan: (deltaMs: number) => void;
  onReset: () => void;
  onPickPin: (p: Pin) => void;
  onPickDate: (t: number) => void;
}

const W = 900, H = 480, M = { l: 12, r: 70, t: 14, b: 28 };
const PW = W - M.l - M.r, PH = H - M.t - M.b;
const hollow = (p: Pin) => p.category === 'custom';

// Render + gesture surface. Selection and range state live in the parent; this only reports intent.
export function TimelineChart({ series, pins, visible, range, highlight, selectedPinId, onZoom, onPan, onReset, onPickPin, onPickDate }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ sx: number; last: number; moved: boolean; pin: Pin | null } | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [tip, setTip] = useState<Pin | null>(null);
  const [t0, t1] = range;

  const toView = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const inPlot = (v: { x: number; y: number }) => v.x >= M.l && v.x <= W - M.r && v.y >= M.t && v.y <= M.t + PH;

  // Ctrl/⌘ + wheel (also trackpad pinch) zooms around the cursor; plain wheel still scrolls the page.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const vx = ((e.clientX - r.left) / r.width) * W;
      onZoom(Math.exp(e.deltaY * 0.0015), Math.min(1, Math.max(0, (vx - M.l) / PW)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [onZoom]);

  const lines = useMemo(
    () => series.filter((s) => visible[s.id]).map((s) => ({ s, pts: s.points.map((p) => ({ t: parseIso(p.date), v: p.value })) })),
    [series, visible],
  );

  // Y domain follows what is visible, so zooming in also zooms vertically.
  const inView = lines.flatMap((l) => l.pts.filter((p) => p.t >= t0 && p.t <= t1).map((p) => p.v));
  const vals = inView.length ? inView : lines.flatMap((l) => l.pts.map((p) => p.v));
  const max = vals.length ? Math.max(...vals) : 1, min = vals.length ? Math.min(...vals) : 0;
  const pad = (max - min) * 0.08 || 0.5;
  const lo = Math.max(0, min - pad), hi = max + pad;
  const x = linearScale(t0, t1, M.l, W - M.r), y = linearScale(lo, hi, M.t + PH, M.t);

  const tags = lines
    .flatMap(({ s, pts }) => {
      const lp = [...pts].reverse().find((p) => p.t <= t1);
      return lp && lp.t >= t0 ? [{ id: s.id, y: y(lp.v), v: lp.v }] : [];
    })
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < tags.length; i++) if (tags[i].y - tags[i - 1].y < 16) tags[i].y = tags[i - 1].y + 16;

  const hoverT = hover && inPlot(hover) ? t0 + ((hover.x - M.l) / PW) * (t1 - t0) : null;
  const hoverV = hover && inPlot(hover) ? Math.max(0, lo + ((M.t + PH - hover.y) / PH) * (hi - lo)) : null;

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (d) {
      if (!d.moved && Math.abs(e.clientX - d.sx) <= 4) return;
      d.moved = true;
      const plotPx = (svgRef.current!.getBoundingClientRect().width * PW) / W;
      onPan((-(e.clientX - d.last) / plotPx) * (t1 - t0));
      d.last = e.clientX;
      setHover(null);
      return;
    }
    setHover(toView(e));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    if (d.pin) return onPickPin(d.pin);
    const v = toView(e);
    if (inPlot(v)) onPickDate(Math.floor((t0 + ((v.x - M.l) / PW) * (t1 - t0)) / DAY) * DAY);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const sp = t1 - t0;
    if (e.key === '+' || e.key === '=') onZoom(1 / 1.5, 0.5);
    else if (e.key === '-') onZoom(1.5, 0.5);
    else if (e.key === 'ArrowLeft') onPan(-sp * 0.15);
    else if (e.key === 'ArrowRight') onPan(sp * 0.15);
    else if (e.key === '0') onReset();
    else return;
    e.preventDefault();
  };

  return (
    <div className="chart-wrap" tabIndex={0} onKeyDown={onKeyDown} aria-label="Price chart. Plus and minus zoom, arrow keys pan, zero resets.">
      <div className="readout">
        <span className="d">{hoverT === null ? 'Latest' : monthLabel(hoverT)}</span>
        {series.filter((s) => visible[s.id]).map((s) => {
          const p = hoverT === null ? s.points[s.points.length - 1] : asOf(s.points, hoverT);
          return <span key={s.id}><span style={{ color: colorOf(s.id) }}>{s.symbol}</span> {p ? `${usd(p.value)}/${s.perUnit}` : '—'}</span>;
        })}
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Line chart of US prices in dollars over time with event pins"
        className="plot"
        onPointerDown={(e) => {
          const el = (e.target as Element).closest('[data-pin]');
          drag.current = { sx: e.clientX, last: e.clientX, moved: false, pin: el ? pins.find((p) => p.id === el.getAttribute('data-pin')) ?? null : null };
          svgRef.current?.setPointerCapture(e.pointerId);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null; }}
        onPointerLeave={() => { setHover(null); setTip(null); }}
      >
        <defs><clipPath id="plot-clip"><rect x={M.l} y={M.t} width={PW} height={PH} /></clipPath></defs>

        {niceTicks(lo, hi).map((v) => (
          <g key={v} className="grid">
            <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} />
            <text x={W - M.r + 8} y={y(v) + 4}>{usd(v)}</text>
          </g>
        ))}
        {makeTicks(t0, t1).map((t) => (
          <g key={t.t}>
            <line className="tick" x1={x(t.t)} x2={x(t.t)} y1={M.t + PH} y2={M.t + PH + 4} />
            <text className="axis" x={x(t.t)} y={H - 9} textAnchor="middle">{t.label}</text>
          </g>
        ))}

        <g clipPath="url(#plot-clip)">
          {highlight && <rect className="shade" x={x(highlight.a)} y={M.t} width={Math.max(0, x(highlight.b) - x(highlight.a))} height={PH} />}
          {highlight?.range && ([[highlight.a, 'START', 4, 'start'], [highlight.b, 'END', -4, 'end']] as const).map(([t, label, dx, anchor]) => (
            <g key={label} className="edge">
              <line x1={x(t)} x2={x(t)} y1={M.t} y2={M.t + PH} />
              <text x={x(t) + dx} y={M.t + PH - 6} textAnchor={anchor}>{label}</text>
            </g>
          ))}
          {lines.map(({ s, pts }) => (
            <path key={s.id} d={pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('')} fill="none" stroke={colorOf(s.id)} strokeWidth={1.8} strokeLinejoin="round" />
          ))}
          {pins.filter((p) => parseIso(p.date) >= t0 && parseIso(p.date) <= t1).map((p) => {
            const px = x(parseIso(p.date)), on = p.id === selectedPinId;
            return (
              <g
                key={p.id}
                className="pin"
                data-pin={p.id}
                tabIndex={0}
                role="button"
                aria-label={`${p.title}, ${p.date}. Show price changes.`}
                onMouseMove={() => setTip(p)}
                onFocus={() => setTip(p)}
                onBlur={() => setTip(null)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onPickPin(p); } }}
              >
                <line x1={px} x2={px} y1={M.t} y2={M.t + PH} strokeWidth={on ? 2 : 1} strokeDasharray={on ? undefined : '4 3'} className={on ? 'on' : undefined} />
                <rect x={px - 9} y={M.t} width={18} height={PH} fill="transparent" />
                <path d={`M${px},${M.t + 2}l5,8h-10z`} className={hollow(p) ? 'hollow' : 'solid'} />
              </g>
            );
          })}
        </g>

        {tags.map((g) => (
          <g key={g.id} className="ptag">
            <rect x={W - M.r + 2} y={g.y - 8} width={M.r - 2} height={16} rx={2} style={{ fill: colorOf(g.id) }} />
            <text x={W - M.r + 7} y={g.y + 4}>{usd(g.v)}</text>
          </g>
        ))}

        {hover && hoverT !== null && hoverV !== null && (
          <g className="xh" pointerEvents="none">
            <line x1={hover.x} x2={hover.x} y1={M.t} y2={M.t + PH} />
            <line x1={M.l} x2={W - M.r} y1={hover.y} y2={hover.y} />
            <rect x={W - M.r + 2} y={hover.y - 8} width={M.r - 2} height={16} rx={2} />
            <text x={W - M.r + 7} y={hover.y + 4}>{usd(hoverV)}</text>
            <rect x={hover.x - 34} y={M.t + PH + 2} width={68} height={16} rx={2} />
            <text x={hover.x} y={M.t + PH + 14} textAnchor="middle">{monthLabel(hoverT)}</text>
          </g>
        )}
      </svg>
      {tip && (
        <div className="tip">
          <b>{tip.date}</b><br />{tip.title}<br />
          {tip.sourceUrl ? <a href={tip.sourceUrl} target="_blank" rel="noopener noreferrer">Source</a> : <i>{hollow(tip) ? 'Added by you' : 'Source pending'}</i>}
        </div>
      )}
      <p className="hint">Hover for a crosshair readout. Drag to pan. Click an event pin, or any point on the chart, to compare prices from that date to the latest reading. Ctrl/⌘ + scroll or pinch to zoom. Selected date: {highlight ? dayLabel(highlight.a) : 'none'}.</p>
    </div>
  );
}
