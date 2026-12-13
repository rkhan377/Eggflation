import { describe, expect, it } from 'vitest';
import { asOf, compare, dataEnd } from '../src/domain/compare';
import type { Series } from '../src/domain/types';
import { iso, parseDay, parseIso } from '../src/lib/dates';
import { searchOptions } from '../src/lib/search';

const s: Series = {
  id: 'eggs', label: 'Eggs', symbol: 'EGGS', unit: 'per dozen', perUnit: 'doz', frequency: 'monthly', source: 'BLS',
  points: [{ date: '2020-01-01', value: 2 }, { date: '2021-01-01', value: 3 }, { date: '2022-01-01', value: 6 }],
};

describe('asOf / compare', () => {
  it('uses the latest reading on or before the date', () => {
    expect(asOf(s.points, parseIso('2021-06-15'))?.value).toBe(3);
    expect(asOf(s.points, parseIso('2019-06-15'))).toBeUndefined();
  });
  it('compares a date with the latest reading', () => {
    const [r] = compare([s], parseIso('2020-06-01'), null);
    expect(r.status).toBe('changed');
    expect(r.change).toBe(4);
    expect(r.pct).toBe(200);
  });
  it('compares a start and an end date', () => {
    const [r] = compare([s], parseIso('2020-06-01'), parseIso('2021-06-01'));
    expect(r.change).toBe(1);
    expect(r.pct).toBe(50);
  });
  it('reports same reading and missing readings', () => {
    expect(compare([s], parseIso('2021-02-01'), parseIso('2021-09-01'))[0].status).toBe('same');
    expect(compare([s], parseIso('2019-01-01'), null)[0].status).toBe('none');
  });
  it('finds the newest reading date', () => {
    expect(iso(dataEnd([s]))).toBe('2022-01-01');
  });
});

describe('parseDay', () => {
  it('accepts common formats and rejects impossible dates', () => {
    for (const f of ['2024-03-05', '3/5/2024', 'Mar 5 2024', 'March 5, 2024', '5 Mar 2024']) expect(iso(parseDay(f)!)).toBe('2024-03-05');
    expect(parseDay('2023-02-30')).toBeNull();
    expect(parseDay('hello')).toBeNull();
  });
});

describe('searchOptions', () => {
  const pins = [{ id: 'u', date: '2022-02-24', title: 'Russia invades Ukraine', category: 'conflict' as const, sourceUrl: '' }];
  const full: [number, number] = [parseIso('2020-01-01'), parseIso('2026-12-13')];
  it('matches events by title and offers to add unpinned dates', () => {
    expect(searchOptions('ukraine', pins, full)[0].k).toBe('pin');
    expect(searchOptions('2024-03-05', pins, full)[0].k).toBe('add');
    expect(searchOptions('2022-02-24', pins, full)[0].k).toBe('pin');
    expect(searchOptions('2019-01-01', pins, full)[0].k).toBe('msg');
  });
});
