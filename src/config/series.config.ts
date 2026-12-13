import type { Series } from '../domain/types';

// Adding a resource = adding one entry here. No other code changes.
export interface SeriesConfig extends Pick<Series, 'id' | 'label' | 'unit' | 'frequency' | 'source'> {
  externalId: string; // FRED series id
  color: string; // CSS variable name
}

export const SERIES_CONFIG: SeriesConfig[] = [
  { id: 'eggs', label: 'Eggs (Grade A large)', unit: 'per dozen', frequency: 'monthly', source: 'BLS via FRED', externalId: 'APU0000708111', color: '--c1' },
  { id: 'tomatoes', label: 'Tomatoes (field grown)', unit: 'per lb', frequency: 'monthly', source: 'BLS via FRED', externalId: 'APU0000712311', color: '--c2' },
  { id: 'cheese', label: 'Cheddar cheese', unit: 'per lb', frequency: 'monthly', source: 'BLS via FRED', externalId: 'APU0000710212', color: '--c3' },
  { id: 'ground-beef', label: 'Ground beef (100%)', unit: 'per lb', frequency: 'monthly', source: 'BLS via FRED', externalId: 'APU0000703112', color: '--c4' },
  { id: 'gas', label: 'Gasoline (regular)', unit: 'per gallon', frequency: 'weekly', source: 'EIA via FRED', externalId: 'GASREGW', color: '--c5' },
];

export const START_DATE = '2020-01-01';
