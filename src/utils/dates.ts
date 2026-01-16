import { MONTHS } from '../data/crops';

export function parseDate(dateStr: string, year = new Date().getFullYear()): Date {
  const [month, day] = dateStr.split(/[-/]/).map(Number);
  return new Date(year, month - 1, day);
}

export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function formatDateRange(dateStr: string): string {
  const [month, day] = dateStr.split(/[-/]/).map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

/**
 * Add days to a MM-DD date string and return the result as MM-DD.
 * Handles year rollover (e.g., adding 30 days to 12-15 returns 01-14).
 */
export function addDaysToDate(dateMMDD: string, days: number, year = new Date().getFullYear()): string {
  const date = parseDate(dateMMDD, year);
  date.setDate(date.getDate() + days);
  return dateToMMDD(date);
}

/** Convert a Date to MM-DD format */
export function dateToMMDD(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

/** Parse MM-DD string to Date object */
export function mmddToDate(mmdd: string, year = new Date().getFullYear()): Date {
  return parseDate(mmdd, year);
}

/**
 * Check if two date ranges overlap.
 * Uses MM-DD format. Assumes same year context unless specified otherwise.
 */
export function dateRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string,
  year = new Date().getFullYear()
): boolean {
  const s1 = parseDate(start1, year);
  const e1 = parseDate(end1, year);
  const s2 = parseDate(start2, year);
  const e2 = parseDate(end2, year);

  // Ranges overlap if: start1 < end2 AND start2 < end1
  return s1 < e2 && s2 < e1;
}

/** Check if a date is before the last spring frost */
export function isDateBeforeFrost(dateMMDD: string, lastSpringFrost: string, year = new Date().getFullYear()): boolean {
  const date = parseDate(dateMMDD, year);
  // Frost dates use MM/DD format, so we need to handle that
  const frostStr = lastSpringFrost.replace('/', '-');
  const frost = parseDate(frostStr, year);
  return date < frost;
}

/** Check if a date falls in summer (June, July, August) */
function isInSummer(dateMMDD: string): boolean {
  const [monthStr] = dateMMDD.split('-');
  const month = Number(monthStr);
  return month >= 6 && month <= 8;
}

export interface SeasonGuidance {
  type: 'warning' | 'success';
  message: string;
}

/**
 * Get season guidance for planting a crop on a given date.
 * Returns warnings for warm crops before frost or cool crops in summer.
 */
export function getSeasonGuidance(
  cropType: 'cool' | 'warm',
  cropName: string,
  plantDateMMDD: string,
  lastSpringFrost: string,
  _firstFallFrost: string
): SeasonGuidance {
  const frostStr = lastSpringFrost.replace('/', '-');

  // Warm crops planted before last frost → warning
  if (cropType === 'warm' && isDateBeforeFrost(plantDateMMDD, frostStr)) {
    const [month, day] = frostStr.split('-').map(Number);
    const frostDisplay = `${MONTHS[month - 1]} ${day}`;
    return {
      type: 'warning',
      message: `${cropName} is a warm-season crop - planting before last frost (${frostDisplay}) may damage plants`,
    };
  }

  // Cool crops planted in summer → may bolt warning
  if (cropType === 'cool' && isInSummer(plantDateMMDD)) {
    return {
      type: 'warning',
      message: `${cropName} may bolt if planted in summer heat`,
    };
  }

  // Otherwise good
  return {
    type: 'success',
    message: `Good planting window for ${cropName}`,
  };
}

/**
 * Calculate harvest dates from plant date.
 * Returns harvestStart and harvestEnd as Date objects.
 */
export function calculateHarvestDates(
  plantDateMMDD: string,
  daysToHarvest: number,
  harvestWindow: number = 14,
  year = new Date().getFullYear()
): { harvestStart: Date; harvestEnd: Date } {
  const plantDate = parseDate(plantDateMMDD, year);

  const harvestStart = new Date(plantDate);
  harvestStart.setDate(harvestStart.getDate() + daysToHarvest);

  const harvestEnd = new Date(harvestStart);
  harvestEnd.setDate(harvestEnd.getDate() + harvestWindow);

  return { harvestStart, harvestEnd };
}

/**
 * Validates that a string is in MM-DD format.
 */
export function isValidMMDD(dateStr: string): boolean {
  if (!/^\d{2}-\d{2}$/.test(dateStr)) return false;
  const [month, day] = dateStr.split('-').map(Number);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  return true;
}


