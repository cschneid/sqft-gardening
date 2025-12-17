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


