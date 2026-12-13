import type { PriceProvider } from '../../domain/interfaces';
import type { PricePoint } from '../../domain/types';
import { normalizeBlsData, type BlsDatum } from '../normalize';

interface BlsResponse {
  status: string;
  message?: string[];
  Results?: { series: { seriesID: string; data: BlsDatum[] }[] };
}

/**
 * BLS Public Data API.
 * v2 (with registration key): 20 years/query, 50 series/query, 500 queries/day.
 * v1 (no key): 10 years/query, 25 series/query, 25 queries/day.
 * Both comfortably cover 5 series from 2020 in a single request.
 */
export class BlsProvider implements PriceProvider {
  constructor(private readonly registrationKey?: string) {}

  async fetchMany(seriesIds: string[], startYear: number, endYear: number): Promise<Record<string, PricePoint[]>> {
    const version = this.registrationKey ? 'v2' : 'v1';
    const res = await fetch(`https://api.bls.gov/publicAPI/${version}/timeseries/data/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seriesid: seriesIds,
        startyear: String(startYear),
        endyear: String(endYear),
        ...(this.registrationKey ? { registrationkey: this.registrationKey } : {}),
      }),
    });
    if (!res.ok) throw new Error(`BLS: HTTP ${res.status}`);
    const json = (await res.json()) as BlsResponse;
    if (json.status !== 'REQUEST_SUCCEEDED' || !json.Results) {
      throw new Error(`BLS: ${json.status} ${(json.message ?? []).join(' | ')}`);
    }
    if (json.message?.length) console.warn('BLS notes:', json.message.join(' | '));

    const out: Record<string, PricePoint[]> = {};
    for (const s of json.Results.series) out[s.seriesID] = normalizeBlsData(s.data);
    return out;
  }
}
