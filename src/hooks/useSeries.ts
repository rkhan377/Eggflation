import { useEffect, useState } from 'react';
import type { SeriesReader } from '../domain/interfaces';
import type { SeriesFile } from '../domain/types';
import { staticSeriesReader } from '../data/staticReaders';

// Reader is injectable (Dependency Inversion); defaults to static JSON.
export function useSeries(reader: SeriesReader = staticSeriesReader) {
  const [data, setData] = useState<SeriesFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    reader.load().then(setData).catch((e: Error) => setError(e.message));
  }, [reader]);
  return { data, error };
}
