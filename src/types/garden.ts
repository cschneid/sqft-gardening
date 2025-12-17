import type { CropKey } from '../data/crops';

export type PlantingType = 'spring' | 'fall';
export type SquareKey = `${number}-${number}`;

export interface SquarePlanting {
  crop: CropKey;
  plantingType: PlantingType;
}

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
  squares: Record<SquareKey, SquarePlanting>;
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


