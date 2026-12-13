// Usage: FRED_API_KEY=... npm run ingest
import { writeFile, mkdir } from 'node:fs/promises';
import { SERIES_CONFIG, START_DATE } from '../src/config/series.config';
import { FredProvider } from '../src/data/providers/fredProvider';
import type { Series, SeriesFile } from '../src/domain/types';

async function main() {
  const key = process.env.FRED_API_KEY;
  if (!key) throw new Error('Set FRED_API_KEY (see .env.example)');
  const provider = new FredProvider(key);

  const series: Series[] = [];
  for (const cfg of SERIES_CONFIG) {
    const points = await provider.fetch(cfg.externalId, START_DATE);
    const { externalId: _e, color: _c, ...meta } = cfg;
    series.push({ ...meta, points });
    console.log(`${cfg.id}: ${points.length} points`);
  }

  const out: SeriesFile = { generatedAt: new Date().toISOString(), preview: false, series };
  await mkdir('public/data', { recursive: true });
  await writeFile('public/data/series.json', JSON.stringify(out, null, 2));
  console.log('Wrote public/data/series.json');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
