// Usage: npm run ingest            (no key: BLS v1 limits)
//        BLS_API_KEY=... npm run ingest   (v2 limits; free key at https://data.bls.gov/registrationEngine/)
import { writeFile, mkdir } from 'node:fs/promises';
import { SERIES_CONFIG, START_YEAR } from '../src/config/series.config';
import { BlsProvider } from '../src/data/providers/blsProvider';
import type { Series, SeriesFile } from '../src/domain/types';

async function main() {
  const provider = new BlsProvider(process.env.BLS_API_KEY);
  const endYear = new Date().getUTCFullYear();
  const byId = await provider.fetchMany(
    SERIES_CONFIG.map((c) => c.externalId),
    START_YEAR,
    endYear,
  );

  const series: Series[] = SERIES_CONFIG.map((cfg) => {
    const points = byId[cfg.externalId] ?? [];
    if (points.length === 0) throw new Error(`No data returned for ${cfg.id} (${cfg.externalId}); check the series id`);
    console.log(`${cfg.id}: ${points.length} points, latest ${points[points.length - 1].date}`);
    const { externalId: _e, color: _c, ...meta } = cfg;
    return { ...meta, points };
  });

  const out: SeriesFile = { generatedAt: new Date().toISOString(), preview: false, series };
  await mkdir('public/data', { recursive: true });
  await writeFile('public/data/series.json', JSON.stringify(out, null, 2));
  console.log('Wrote public/data/series.json');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
