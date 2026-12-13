import type { PricePoint, Pin, SeriesFile } from './types';

/** Fetches raw observations for one external series (used by ingest script). */
export interface PriceProvider {
  fetch(externalId: string, startDate: string): Promise<PricePoint[]>;
}

/** Narrow read interfaces so UI code never sees ingestion concerns. */
export interface SeriesReader {
  load(): Promise<SeriesFile>;
}

export interface PinReader {
  load(): Promise<Pin[]>;
}
