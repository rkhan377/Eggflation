import { describe, expect, it } from 'vitest';
import { normalizeFredObservations, toIndexed } from '../src/data/normalize';

describe('normalizeFredObservations', () => {
  it('drops missing values and rounds to cents', () => {
    const out = normalizeFredObservations([
      { date: '2020-01-01', value: '1.5499' },
      { date: '2020-02-01', value: '.' },
    ]);
    expect(out).toEqual([{ date: '2020-01-01', value: 1.55 }]);
  });
});

describe('toIndexed', () => {
  it('sets the first point to 100', () => {
    const out = toIndexed([{ date: 'a', value: 2 }, { date: 'b', value: 4 }]);
    expect(out.map((p) => p.value)).toEqual([100, 200]);
  });
});
