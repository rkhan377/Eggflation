# Eggflation

US average prices (eggs, tomatoes, cheddar, ground beef, gas) from 2020 to present, all from BLS Average Price Data, with dated pins for elections, tariffs and the Iran war. Stock-ticker style chart with prices in dollars. Visualization only: no causal claims.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run build
```

## Load real data

The repo ships with approximate **placeholder** values (`preview: true`). To replace them with BLS data:

```bash
npm run ingest                       # no key: BLS v1 API (25 queries/day)
BLS_API_KEY=your_key npm run ingest  # optional free key: BLS v2 API
cp .env.example .env                 # if you prefer storing the key locally
```

This makes one request for all five series and writes `public/data/series.json`. Series IDs live in `src/config/series.config.ts`:

| Item | BLS series id |
|---|---|
| Eggs, Grade A large, per dozen | APU0000708111 |
| Tomatoes, field grown, per lb | APU0000712311 |
| Cheddar cheese, per lb | APU0000710212 |
| Ground beef, 100%, per lb | APU0000703112 |
| Gasoline, unleaded regular, per gallon | APU000074714 |

All are monthly national (US city average) values. Missing months appear as gaps. The GitHub Action in `.github/workflows/refresh-data.yml` re-runs the ingest weekly (optionally add `BLS_API_KEY` as a repo secret).

## Features

- Ticker tape, dollar y-axis (right side), unit labels on every price (`/doz`, `/lb`, `/gal`), last-price tags, crosshair readout
- Price rises are red, falls are green
- Zoom and pan: drag, Ctrl/⌘ + scroll or pinch, +/- buttons, 1Y/2Y/5Y/ALL presets, keyboard (+ - arrows 0)
- Click an event pin **or any point on the chart** to see each item's price at that date vs. the latest reading
- Compare any start date with an end date (blank end = latest reading)
- Search events by title/date, or type any single date to add a custom pin (saved in this browser, removable)

## Structure (SOLID)

| Path | Responsibility |
|---|---|
| `src/domain` | Types, small interfaces, and pure comparison logic (`compare.ts`) |
| `src/config/series.config.ts` | Add a resource here, nothing else changes (Open/Closed) |
| `src/data` | BLS provider, normalization, static readers |
| `src/lib` | Date parsing/formatting, search, formatting helpers (pure, tested) |
| `src/hooks` | `useSeries`, `usePins` (injectable readers), `useCustomPins` (localStorage) |
| `src/features/chart` | Render-only chart; reports zoom/pan/pick intents |
| `src/features/zoom` | Range math, hook, controls |
| `src/features/panel` | Side panel for event, point, and range comparisons |
| `src/features/search`, `compare`, `ticker`, `controls` | Search box, date-range bar, ticker tape, series buttons |
| `src/content/pins.json` | Pin dates. Every pin needs a `sourceUrl` (empty = pending) |
| `scripts/ingest.ts` | Fetches BLS and writes static JSON |

## TODO

- Run the first ingest and verify the BLS series IDs return data. Fill the pending tariff source.
- More pins (midterms, tariff effective dates, Iran war milestones).
- Regional data (BLS publishes food average prices for the four Census regions, not states or counties).
