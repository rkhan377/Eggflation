import type { PricePoint, Pin, SeriesFile } from './types';

/** Fetches raw observations for external series (used by the ingest script). One call, many series. */
export interface PriceProvider {
  fetchMany(seriesIds: string[], startYear: number, endYear: number): Promise<Record<string, PricePoint[]>>;
}

/** Narrow read interfaces so UI code never sees ingestion concerns. */
export interface SeriesReader {
  load(): Promise<SeriesFile>;
}

export interface PinReader {
  load(): Promise<Pin[]>;
}
