import { CarStats } from '../types/game';

export const INITIAL_CARS: CarStats[] = [
  {
    id: 'apex_gtr',
    name: 'Red Apex GT-R',
    tagline: 'The Pinnacle Supercar · Precision Engineering',
    unlocked: true,
    price: 0,
    topSpeedBase: 290,
    accelBase: 8.5,
    handlingBase: 0.82,
    nitroBase: 1.35,
    color: '#e60026', // Apex Red
    accentColor: '#1a1a1a',
    style: 'supercar',
  },
  {
    id: 'phantom_gts',
    name: 'Phantom GTS',
    tagline: 'V10 Beast · High Velocity Predator',
    unlocked: false,
    price: 2500,
    topSpeedBase: 315,
    accelBase: 8.8,
    handlingBase: 0.78,
    nitroBase: 1.4,
    color: '#0d2b6b', // Midnight Blue
    accentColor: '# silver',
    style: 'muscle',
  },
  {
    id: 'cyber_strike',
    name: 'Cyber Strike EV',
    tagline: 'Instant Torque Quad-Motor · Razor Sharp Grip',
    unlocked: false,
    price: 6000,
    topSpeedBase: 305,
    accelBase: 9.6,
    handlingBase: 0.92,
    nitroBase: 1.5,
    color: '#00e5ff', // Cyber Cyan
    accentColor: '#ff007f',
    style: 'cyber',
  },
  {
    id: 'titan_raptor',
    name: 'Titan Raptor GT',
    tagline: 'Heavy Armour · Extreme Downforce & Drift Stability',
    unlocked: false,
    price: 11000,
    topSpeedBase: 285,
    accelBase: 8.2,
    handlingBase: 0.85,
    nitroBase: 1.45,
    color: '#ff6600', // Tuscan Orange
    accentColor: '#222222',
    style: 'offroad',
  },
  {
    id: 'venom_hypersport',
    name: 'Venom HyperSport',
    tagline: 'Ultimate Racing Machine · 1400 HP Twin Turbo',
    unlocked: false,
    price: 20000,
    topSpeedBase: 340,
    accelBase: 10.2,
    handlingBase: 0.95,
    nitroBase: 1.6,
    color: '#ffd700', // Metallic Gold
    accentColor: '#cc0022',
    style: 'hyper',
  },
];

export const AVAILABLE_COLORS = [
  { name: 'Apex Red', hex: '#e60026' },
  { name: 'Midnight Blue', hex: '#0a3580' },
  { name: 'Cyber Cyan', hex: '#00e5ff' },
  { name: 'Stealth Black', hex: '#18181b' },
  { name: 'Tuscan Orange', hex: '#ff6200' },
  { name: 'Toxic Lime', hex: '#22c55e' },
  { name: 'Royal Purple', hex: '#8b5cf6' },
  { name: 'Metallic Gold', hex: '#eab308' },
  { name: 'Arctic White', hex: '#f8fafc' },
];

export const UPGRADE_PRICES = {
  engine: [400, 800, 1500, 3000, 5000],
  accel: [350, 750, 1400, 2800, 4800],
  handling: [300, 650, 1200, 2400, 4200],
  nitro: [300, 700, 1300, 2600, 4500],
};
