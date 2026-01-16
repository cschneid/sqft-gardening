import { describe, expect, it } from 'vitest';
import {
  addDaysToDate,
  calculateHarvestDates,
  dateRangesOverlap,
  dateToMMDD,
  formatDateRange,
  getSeasonGuidance,
  isDateBeforeFrost,
  isValidMMDD,
  mmddToDate,
  parseDate,
} from '../dates';

describe('dates', () => {
  describe('parseDate', () => {
    it('parses MM-DD into a Date with the provided year', () => {
      const d = parseDate('05-15', 2025);
      expect(d.getFullYear()).toBe(2025);
      expect(d.getMonth()).toBe(4);
      expect(d.getDate()).toBe(15);
    });

    it('also accepts MM/DD', () => {
      const d = parseDate('10/01', 2025);
      expect(d.getFullYear()).toBe(2025);
      expect(d.getMonth()).toBe(9);
      expect(d.getDate()).toBe(1);
    });
  });

  describe('formatDateRange', () => {
    it('formats MM-DD using month abbreviations', () => {
      expect(formatDateRange('04-01')).toBe('Apr 1');
      expect(formatDateRange('10-31')).toBe('Oct 31');
    });

    it('also accepts MM/DD', () => {
      expect(formatDateRange('05/15')).toBe('May 15');
    });
  });

  describe('dateToMMDD', () => {
    it('converts a Date to MM-DD format', () => {
      const d = new Date(2025, 3, 15); // April 15
      expect(dateToMMDD(d)).toBe('04-15');
    });

    it('pads single-digit months and days with zeros', () => {
      const d = new Date(2025, 0, 5); // January 5
      expect(dateToMMDD(d)).toBe('01-05');
    });
  });

  describe('mmddToDate', () => {
    it('parses MM-DD string to Date', () => {
      const d = mmddToDate('07-20', 2025);
      expect(d.getFullYear()).toBe(2025);
      expect(d.getMonth()).toBe(6);
      expect(d.getDate()).toBe(20);
    });
  });

  describe('addDaysToDate', () => {
    it('adds days to a MM-DD date', () => {
      expect(addDaysToDate('05-01', 10, 2025)).toBe('05-11');
    });

    it('handles month rollover', () => {
      expect(addDaysToDate('05-25', 10, 2025)).toBe('06-04');
    });

    it('handles year rollover', () => {
      expect(addDaysToDate('12-25', 15, 2025)).toBe('01-09');
    });
  });

  describe('dateRangesOverlap', () => {
    it('returns true for overlapping ranges', () => {
      expect(dateRangesOverlap('05-01', '05-31', '05-15', '06-15', 2025)).toBe(true);
    });

    it('returns false for non-overlapping ranges', () => {
      expect(dateRangesOverlap('05-01', '05-31', '06-01', '06-30', 2025)).toBe(false);
    });

    it('returns true when one range contains the other', () => {
      expect(dateRangesOverlap('05-01', '06-30', '05-15', '06-01', 2025)).toBe(true);
    });

    it('returns false for adjacent ranges (no overlap)', () => {
      expect(dateRangesOverlap('05-01', '05-15', '05-15', '05-31', 2025)).toBe(false);
    });
  });

  describe('isDateBeforeFrost', () => {
    it('returns true if date is before last spring frost', () => {
      expect(isDateBeforeFrost('04-01', '05/15', 2025)).toBe(true);
    });

    it('returns false if date is after last spring frost', () => {
      expect(isDateBeforeFrost('06-01', '05/15', 2025)).toBe(false);
    });

    it('returns false if date equals last spring frost', () => {
      expect(isDateBeforeFrost('05-15', '05/15', 2025)).toBe(false);
    });
  });

  describe('getSeasonGuidance', () => {
    it('warns for warm crops planted before last frost', () => {
      const guidance = getSeasonGuidance('warm', 'Tomato', '04-01', '05/15', '10/01');
      expect(guidance.type).toBe('warning');
      expect(guidance.message).toContain('warm-season crop');
      expect(guidance.message).toContain('Tomato');
    });

    it('warns for cool crops planted in summer', () => {
      const guidance = getSeasonGuidance('cool', 'Lettuce', '07-01', '05/15', '10/01');
      expect(guidance.type).toBe('warning');
      expect(guidance.message).toContain('bolt');
    });

    it('returns success for warm crops planted after frost', () => {
      const guidance = getSeasonGuidance('warm', 'Tomato', '05-20', '05/15', '10/01');
      expect(guidance.type).toBe('success');
      expect(guidance.message).toContain('Good planting window');
    });

    it('returns success for cool crops planted in spring', () => {
      const guidance = getSeasonGuidance('cool', 'Lettuce', '04-15', '05/15', '10/01');
      expect(guidance.type).toBe('success');
      expect(guidance.message).toContain('Good planting window');
    });
  });

  describe('calculateHarvestDates', () => {
    it('calculates harvest start and end dates', () => {
      const { harvestStart, harvestEnd } = calculateHarvestDates('05-01', 60, 14, 2025);

      // 60 days after May 1 = June 30
      expect(harvestStart.getMonth()).toBe(5); // June
      expect(harvestStart.getDate()).toBe(30);

      // 14 days after June 30 = July 14
      expect(harvestEnd.getMonth()).toBe(6); // July
      expect(harvestEnd.getDate()).toBe(14);
    });

    it('uses default harvest window of 14 days', () => {
      const { harvestStart, harvestEnd } = calculateHarvestDates('05-01', 30, undefined, 2025);

      // harvest window should be 14 days
      const windowDays = Math.round((harvestEnd.getTime() - harvestStart.getTime()) / (1000 * 60 * 60 * 24));
      expect(windowDays).toBe(14);
    });
  });

  describe('isValidMMDD', () => {
    it('returns true for valid MM-DD format', () => {
      expect(isValidMMDD('01-15')).toBe(true);
      expect(isValidMMDD('12-31')).toBe(true);
      expect(isValidMMDD('06-01')).toBe(true);
    });

    it('returns false for invalid month', () => {
      expect(isValidMMDD('13-01')).toBe(false);
      expect(isValidMMDD('00-15')).toBe(false);
    });

    it('returns false for invalid day', () => {
      expect(isValidMMDD('05-00')).toBe(false);
      expect(isValidMMDD('05-32')).toBe(false);
    });

    it('returns false for wrong format', () => {
      expect(isValidMMDD('5-15')).toBe(false);
      expect(isValidMMDD('05/15')).toBe(false);
      expect(isValidMMDD('2025-05-15')).toBe(false);
    });
  });
});


