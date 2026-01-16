import type { CropKey } from '../data/crops';

export type SquareKey = `${number}-${number}`;

/** A single planting in a square (supports multiple per square for succession) */
export interface Planting {
  id: string;
  crop: CropKey | string;
  plantDate: string; // 'MM-DD' format
  varietyId?: string;
}

/** Square data is now an array of plantings */
export type SquareData = Planting[];

export interface GardenFrostDates {
  /** MM/DD */
  lastSpring: string;
  /** MM/DD */
  firstFall: string;
}

export interface Bed {
  id: number;
  name: string;
  width: number;
  height: number;
  squares: Record<SquareKey, SquareData>;
}

export interface Garden {
  id: string;
  name: string;
  frostDates: GardenFrostDates;
  beds: Bed[];
}

export interface SquareCoord {
  x: number;
  y: number;
}


