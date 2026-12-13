import type { PinReader, SeriesReader } from '../domain/interfaces';
import type { Pin, SeriesFile } from '../domain/types';
import pins from '../content/pins.json';

const base = import.meta.env.BASE_URL;

export const staticSeriesReader: SeriesReader = {
  async load(): Promise<SeriesFile> {
    const res = await fetch(`${base}data/series.json`);
    if (!res.ok) throw new Error('Could not load series.json');
    return (await res.json()) as SeriesFile;
  },
};

export const staticPinReader: PinReader = {
  async load(): Promise<Pin[]> {
    return pins as Pin[];
  },
};
