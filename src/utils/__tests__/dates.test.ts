import { describe, expect, it } from 'vitest';
import { formatDateRange, parseDate } from '../dates';

describe('dates', () => {
  it('parseDate parses MM-DD into a Date with the provided year', () => {
    const d = parseDate('05-15', 2025);
    expect(d.getFullYear()).toBe(2025);
    expect(d.getMonth()).toBe(4);
    expect(d.getDate()).toBe(15);
  });

  it('parseDate also accepts MM/DD', () => {
    const d = parseDate('10/01', 2025);
    expect(d.getFullYear()).toBe(2025);
    expect(d.getMonth()).toBe(9);
    expect(d.getDate()).toBe(1);
  });

  it('formatDateRange formats MM-DD using month abbreviations', () => {
    expect(formatDateRange('04-01')).toBe('Apr 1');
    expect(formatDateRange('10-31')).toBe('Oct 31');
  });

  it('formatDateRange also accepts MM/DD', () => {
    expect(formatDateRange('05/15')).toBe('May 15');
  });
});


