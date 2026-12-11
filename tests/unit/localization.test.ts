import { describe, expect, it } from 'vitest';
import { localeForPath, localizedPath, normalizePilotSearch, translate } from '@/lib/localization';

describe('Hindi pilot routing and search', () => {
  it('preserves English paths and maps only supported Hindi routes', () => {
    expect(localizedPath('/', 'hi')).toBe('/hi');
    expect(localizedPath('/authorities/ssc', 'hi')).toBe('/hi/authorities/ssc');
    expect(localizedPath('/hi/authorities/ssc', 'en')).toBe('/authorities/ssc');
    expect(localizedPath('/past-papers', 'hi')).toBe('/past-papers');
    expect(localeForPath('/hindi')).toBe('en');
  });

  it('normalizes known Hindi aliases without rewriting unrelated words', () => {
    expect(normalizePilotSearch('एस एस सी सी जी एल')).toBe('SSC CGL');
    expect(normalizePilotSearch('एसएससी सीजीएल 2026')).toBe('SSC CGL 2026');
    expect(normalizePilotSearch('RRB राजस्थान')).toBe('RRB Rajasthan');
    expect(normalizePilotSearch('परीक्षा एसएससीअलग')).toBe('परीक्षा एसएससीअलग');
  });

  it('translates interface labels and falls back to its supplied source', () => {
    expect(translate('hi', 'Opportunities')).toBe('अवसर');
    expect(translate('en', 'Opportunities')).toBe('Opportunities');
    expect(translate('hi', 'Staff Selection Commission')).toBe('Staff Selection Commission');
  });
});
