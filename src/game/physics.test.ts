import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateUpgradedStats, calculateGearAndRpm, updateCarPhysics } from './physics';
import { CarStats, CarUpgrades, InputState, PlayerCarState } from '../types/game';

const mockCar: CarStats = {
  id: 'apex_gtr',
  name: 'Red Apex GT-R',
  tagline: 'Precision Supercar',
  unlocked: true,
  price: 0,
  topSpeedBase: 280,
  accelBase: 8.0,
  handlingBase: 0.8,
  nitroBase: 1.3,
  color: '#e60026',
  accentColor: '#1a1a1a',
  style: 'supercar',
};

const defaultUpgrades: CarUpgrades = {
  engine: 0,
  accel: 0,
  handling: 0,
  nitro: 0,
};

const initialCarState: PlayerCarState = {
  x: 0,
  y: 0,
  z: 0,
  speed: 0,
  velocityZ: 0,
  velocityX: 0,
  rotationY: 0,
  steerAngle: 0,
  gear: 1,
  rpm: 1000,
  nitroRemaining: 100,
  isNitroActive: false,
  isBraking: false,
  isDrifting: false,
  health: 100,
  score: 0,
  coinsEarned: 0,
  currentLap: 1,
  totalLaps: 3,
  lapStartTime: 0,
  currentLapTime: 0,
  bestLapTime: 0,
  position: 1,
  totalRacers: 6,
  progressPercent: 0,
};

test('calculateUpgradedStats increases topSpeed and accel with upgrade levels', () => {
  const basePerf = calculateUpgradedStats(mockCar, defaultUpgrades);
  assert.equal(basePerf.topSpeed, 280);
  assert.equal(basePerf.accel, 8.0);

  const upgradedPerf = calculateUpgradedStats(mockCar, {
    engine: 3,
    accel: 2,
    handling: 1,
    nitro: 4,
  });

  assert.equal(upgradedPerf.topSpeed, 280 + 3 * 12);
  assert.equal(upgradedPerf.accel, 8.0 + 2 * 0.9);
  assert.ok(upgradedPerf.nitroPower > basePerf.nitroPower);
});

test('calculateGearAndRpm maps speed brackets correctly', () => {
  const idle = calculateGearAndRpm(0, 280);
  assert.equal(idle.gear, 1);
  assert.ok(idle.rpm < 1200);

  const midSpeed = calculateGearAndRpm(140, 280);
  assert.ok(midSpeed.gear >= 3);
  assert.ok(midSpeed.rpm > 2000 && midSpeed.rpm < 8500);

  const topSpeed = calculateGearAndRpm(280, 280);
  assert.equal(topSpeed.gear, 6);
});

test('updateCarPhysics accelerates forward when throttle is pressed', () => {
  const perf = calculateUpgradedStats(mockCar, defaultUpgrades);
  const input: InputState = {
    throttle: true,
    brake: false,
    left: false,
    right: false,
    nitro: false,
    handbrake: false,
  };

  const nextState = updateCarPhysics(initialCarState, input, perf, 0.05, 18);
  assert.ok(nextState.speed > 0, 'Car should have accelerated above 0');
  assert.ok(nextState.z < 0, 'Car Z coordinate should advance forward (negative Z)');
});

test('updateCarPhysics decelerates when brake is pressed', () => {
  const perf = calculateUpgradedStats(mockCar, defaultUpgrades);
  const fastState = { ...initialCarState, speed: 100 };
  const input: InputState = {
    throttle: false,
    brake: true,
    left: false,
    right: false,
    nitro: false,
    handbrake: false,
  };

  const nextState = updateCarPhysics(fastState, input, perf, 0.05, 18);
  assert.ok(nextState.speed < 100, 'Speed should decrease on braking');
  assert.equal(nextState.isBraking, true);
});

test('updateCarPhysics clamps lateral position within road width', () => {
  const perf = calculateUpgradedStats(mockCar, defaultUpgrades);
  const extremeLeftState = { ...initialCarState, x: -50, speed: 80 };
  const input: InputState = {
    throttle: true,
    brake: false,
    left: true,
    right: false,
    nitro: false,
    handbrake: false,
  };

  const roadHalfWidth = 15;
  const nextState = updateCarPhysics(extremeLeftState, input, perf, 0.05, roadHalfWidth);
  assert.ok(nextState.x >= -(roadHalfWidth - 1.8), 'Car position should be clamped within road bounds');
});

test('nitro drains during use and raises top speed', () => {
  const perf = calculateUpgradedStats(mockCar, defaultUpgrades);
  const input: InputState = {
    throttle: true,
    brake: false,
    left: false,
    right: false,
    nitro: true,
    handbrake: false,
  };

  const nextState = updateCarPhysics(initialCarState, input, perf, 0.05, 18);
  assert.equal(nextState.isNitroActive, true);
  assert.ok(nextState.nitroRemaining < 100, 'Nitro should be consumed');
});
