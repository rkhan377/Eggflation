export type SeriesId = 'eggs' | 'tomatoes' | 'cheese' | 'ground-beef' | 'gas';

export interface PricePoint {
  date: string; // ISO yyyy-mm-dd
  value: number;
}

export interface Series {
  id: SeriesId;
  label: string;
  symbol: string; // ticker symbol, e.g. EGGS
  unit: string; // "per dozen"
  perUnit: string; // short form shown next to prices: "doz", "lb", "gal"
  frequency: 'monthly' | 'weekly';
  source: string;
  points: PricePoint[];
}

export type PinCategory = 'election' | 'conflict' | 'tariff' | 'custom';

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

/** What the side panel is showing. */
export type Selection =
  | { kind: 'pin'; pin: Pin } // a built-in event or a saved custom date
  | { kind: 'point'; date: string } // an unsaved date clicked on the chart
  | { kind: 'range'; a: number; b: number | null }; // start/end comparison; null end = latest reading
