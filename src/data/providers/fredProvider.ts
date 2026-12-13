import type { PriceProvider } from '../../domain/interfaces';
import type { PricePoint } from '../../domain/types';
import { normalizeFredObservations, type FredObservation } from '../normalize';

export class FredProvider implements PriceProvider {
  constructor(private readonly apiKey: string) {}

  async fetch(seriesId: string, startDate: string): Promise<PricePoint[]> {
    const url =
      'https://api.stlouisfed.org/fred/series/observations' +
      `?series_id=${encodeURIComponent(seriesId)}&api_key=${this.apiKey}` +
      `&file_type=json&observation_start=${startDate}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`FRED ${seriesId}: HTTP ${res.status}`);
    const json = (await res.json()) as { observations: FredObservation[] };
    return normalizeFredObservations(json.observations);
  }
}
