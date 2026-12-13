import { describe, expect, it } from 'vitest';
import { normalizeBlsData, toIndexed } from '../src/data/normalize';

describe('normalizeBlsData', () => {
  it('dates monthly rows, rounds to cents, skips missing and annual rows', () => {
    const out = normalizeBlsData([
      { year: '2020', period: 'M02', value: '1.6249' },
      { year: '2020', period: 'M01', value: '1.5499' },
      { year: '2020', period: 'M03', value: '-' },
      { year: '2020', period: 'M13', value: '1.50' },
    ]);
    expect(out).toEqual([
      { date: '2020-01-01', value: 1.55 },
      { date: '2020-02-01', value: 1.62 },
    ]);
  });
});

describe('toIndexed', () => {
  it('sets the first point to 100', () => {
    const out = toIndexed([{ date: 'a', value: 2 }, { date: 'b', value: 4 }]);
    expect(out.map((p) => p.value)).toEqual([100, 200]);
  });
});
