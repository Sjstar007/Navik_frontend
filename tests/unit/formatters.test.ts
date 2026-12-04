import { describe, expect, it } from 'vitest';
import {
  extractHostname,
  formatFieldOrNotStated,
  formatIstDate,
  formatIstDateTime,
  getConfidenceMeta,
  getLifecycleStatusMeta,
} from '@/lib/formatters';

describe('IST Formatters and Status Helpers', () => {
  it('formats ISO timestamps into Asia/Kolkata IST dates and datetimes', () => {
    // 2026-12-04T12:00:00.000Z === 04 Dec 2026, 05:30 pm IST
    const date = formatIstDate('2026-12-04T12:00:00.000Z');
    const dateTime = formatIstDateTime('2026-12-04T12:00:00.000Z');

    expect(date).toContain('04 Dec 2026');
    expect(dateTime).toContain('IST');
    expect(dateTime).toContain('04 Dec 2026');
  });

  it('handles null or invalid dates gracefully', () => {
    expect(formatIstDate(null)).toBeNull();
    expect(formatIstDateTime(undefined)).toBeNull();
    expect(formatIstDate('not-a-date')).toBeNull();
  });

  it('never guesses missing fields and falls back to Not stated in the source', () => {
    expect(formatFieldOrNotStated(null)).toBe('Not stated in the source');
    expect(formatFieldOrNotStated('   ')).toBe('Not stated in the source');
    expect(formatFieldOrNotStated('Rs. 100')).toBe('Rs. 100');
  });

  it('maps lifecycle and confidence statuses with non-color symbols', () => {
    const open = getLifecycleStatusMeta('APPLICATION_OPEN');
    expect(open.label).toBe('Application Open');
    expect(open.symbol).toBeTruthy();

    const postponed = getLifecycleStatusMeta('POSTPONED');
    expect(postponed.label).toBe('Postponed');

    const tentative = getConfidenceMeta('VERIFIED', true);
    expect(tentative.tone).toBe('tentative');
    expect(tentative.label).toContain('Tentative');
  });

  it('extracts clean hostname from official URLs', () => {
    expect(extractHostname('https://www.ibps.in/notifications')).toBe('ibps.in');
    expect(extractHostname('https://ssc.gov.in/')).toBe('ssc.gov.in');
  });
});
