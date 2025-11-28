export interface ElectronConfig {
  id: string;
  shellIndex: number; // 0 to 3
  startAngle: number;
  speed: number;
  isLeaving?: boolean;
}

export enum AtomState {
  NEUTRAL = 'Fe',
  IONIZED = 'Fe+'
}