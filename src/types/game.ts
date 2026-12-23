export type GameState = 'title' | 'garage' | 'playing' | 'paused' | 'victory' | 'gameover';

export type GameMode = 'career' | 'quick_race' | 'traffic' | 'time_trial' | 'championship';

export type WeatherType = 'day' | 'sunset' | 'night' | 'rain' | 'fog';

export type TrackType = 'city' | 'highway' | 'mountain';

export type CameraView = 'chase' | 'cockpit' | 'close';

export interface CarStats {
  id: string;
  name: string;
  tagline: string;
  unlocked: boolean;
  price: number;
  topSpeedBase: number; // km/h
  accelBase: number;    // m/s^2
  handlingBase: number; // 0-1
  nitroBase: number;    // duration/multiplier
  color: string;
  accentColor: string;
  style: 'supercar' | 'muscle' | 'cyber' | 'offroad' | 'hyper';
}

export interface CarUpgrades {
  engine: number;    // 0 to 5
  accel: number;     // 0 to 5
  handling: number;  // 0 to 5
  nitro: number;     // 0 to 5
}

export interface PlayerCarState {
  x: number;
  y: number;
  z: number;
  speed: number;       // km/h
  velocityZ: number;
  velocityX: number;
  rotationY: number;
  steerAngle: number;
  gear: number;
  rpm: number;
  nitroRemaining: number; // 0 to 100
  isNitroActive: boolean;
  isBraking: boolean;
  isDrifting: boolean;
  health: number;         // 100 max
  score: number;
  coinsEarned: number;
  currentLap: number;
  totalLaps: number;
  lapStartTime: number;
  currentLapTime: number;
  bestLapTime: number;
  position: number;
  totalRacers: number;
  progressPercent: number;
}

export interface InputState {
  throttle: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  nitro: boolean;
  handbrake: boolean;
}

export interface OpponentCar {
  id: number;
  name: string;
  carIndex: number;
  x: number;
  y: number;
  z: number;
  speed: number;
  targetSpeed: number;
  lane: number;
  color: string;
  rotationY: number;
  isTraffic?: boolean;
}

export interface TrackObstacle {
  id: number;
  type: 'boost_pad' | 'coin' | 'barrier' | 'oil_slick' | 'ramp';
  x: number;
  y: number;
  z: number;
  collected?: boolean;
}

export interface RaceSettings {
  mode: GameMode;
  track: TrackType;
  weather: WeatherType;
  laps: number;
  trafficDensity: 'low' | 'medium' | 'high';
  aiDifficulty: 'easy' | 'medium' | 'hard';
}
