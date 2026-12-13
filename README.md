# Eggflation

US average prices (eggs, tomatoes, cheddar, ground beef, gas) from 2020 to present, with dated pins for elections, tariffs and the Iran war. Visualization only: no causal claims.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run build
```

## Load real data

The repo ships with approximate **placeholder** values (`preview: true`). To replace them:

```bash
cp .env.example .env        # add your free FRED API key
FRED_API_KEY=your_key npm run ingest
```

This writes `public/data/series.json`. The GitHub Action in `.github/workflows/refresh-data.yml` does the same weekly (add `FRED_API_KEY` as a repo secret).

## Structure (SOLID)

| Path | Responsibility |
|---|---|
| `src/domain` | Types and small interfaces (`PriceProvider`, `SeriesReader`, `PinReader`) |
| `src/config/series.config.ts` | Add a resource here, nothing else changes (Open/Closed) |
| `src/data` | Provider (FRED), normalization, static readers |
| `src/hooks` | `useSeries`, `usePins` take an injectable reader (Dependency Inversion) |
| `src/features/chart` | Render-only chart; receives plain data |
| `src/features/controls` | Series and mode toggles |
| `src/content/pins.json` | Pin dates. Every pin needs a `sourceUrl` (empty = pending) |
| `scripts/ingest.ts` | Fetches and writes static JSON |

## TODO

- Verify FRED series IDs and fill the pending tariff source.
- Add more pins (midterms, tariff effective dates, Iran war milestones).
- Date range slider, mobile polish, chart text alternative.
- Regional/Maryland data (check BLS coverage first).
