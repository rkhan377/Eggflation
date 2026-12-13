export type SeriesId = 'eggs' | 'tomatoes' | 'cheese' | 'ground-beef' | 'gas';

export interface PricePoint {
  date: string; // ISO yyyy-mm-dd
  value: number;
}

export interface Series {
  id: SeriesId;
  label: string;
  unit: string; // "per dozen", "per lb", "per gallon"
  frequency: 'monthly' | 'weekly';
  source: string;
  points: PricePoint[];
}

export type PinCategory = 'election' | 'conflict' | 'tariff';

export interface Pin {
  id: string;
  date: string; // ISO yyyy-mm-dd
  title: string;
  category: PinCategory;
  sourceUrl: string; // empty string = source pending
}

export interface SeriesFile {
  generatedAt: string;
  preview: boolean; // true while data is placeholder, false after ingest
  series: Series[];
}

export type ValueMode = 'indexed' | 'actual';
