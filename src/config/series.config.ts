import type { Series } from '../domain/types';

// Adding a resource = adding one entry here. No other code changes.
export interface SeriesConfig
  extends Pick<Series, 'id' | 'label' | 'symbol' | 'unit' | 'perUnit' | 'frequency' | 'source'> {
  externalId: string; // BLS Average Price series id
  color: string; // CSS variable name
}

const BLS = 'BLS Average Price Data';

export const SERIES_CONFIG: SeriesConfig[] = [
  { id: 'eggs', label: 'Eggs (Grade A large)', symbol: 'EGGS', unit: 'per dozen', perUnit: 'doz', frequency: 'monthly', source: BLS, externalId: 'APU0000708111', color: '--c1' },
  { id: 'tomatoes', label: 'Tomatoes (field grown)', symbol: 'TMTO', unit: 'per lb', perUnit: 'lb', frequency: 'monthly', source: BLS, externalId: 'APU0000712311', color: '--c2' },
  { id: 'cheese', label: 'Cheddar cheese', symbol: 'CHDR', unit: 'per lb', perUnit: 'lb', frequency: 'monthly', source: BLS, externalId: 'APU0000710212', color: '--c3' },
  { id: 'ground-beef', label: 'Ground beef (100%)', symbol: 'BEEF', unit: 'per lb', perUnit: 'lb', frequency: 'monthly', source: BLS, externalId: 'APU0000703112', color: '--c4' },
  { id: 'gas', label: 'Gasoline (regular, unleaded)', symbol: 'GAS', unit: 'per gallon', perUnit: 'gal', frequency: 'monthly', source: BLS, externalId: 'APU000074714', color: '--c5' },
];

export const START_YEAR = 2020;
export const colorOf = (id: string) => `var(${SERIES_CONFIG.find((c) => c.id === id)?.color ?? '--fg'})`;
