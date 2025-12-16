import type { CropKey } from '../data/crops';

export type PlantingType = 'spring' | 'fall';
export type SquareKey = `${number}-${number}`;

export interface SquarePlanting {
  crop: CropKey;
  plantingType: PlantingType;
}

export interface Bed {
  id: number;
  name: string;
  width: number;
  height: number;
  squares: Record<SquareKey, SquarePlanting>;
}

export interface SquareCoord {
  x: number;
  y: number;
}


