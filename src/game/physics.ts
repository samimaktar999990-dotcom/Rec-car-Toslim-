import { CarStats, CarUpgrades, InputState, PlayerCarState } from '../types/game';

export interface UpgradedPerformance {
  topSpeed: number;   // km/h
  accel: number;      // m/s^2 equivalent
  handling: number;   // 0 to 1
  nitroPower: number; // multiplier e.g. 1.4
}

export function calculateUpgradedStats(car: CarStats, upgrades: CarUpgrades): UpgradedPerformance {
  const topSpeed = car.topSpeedBase + (upgrades.engine * 12);
  const accel = car.accelBase + (upgrades.accel * 0.9);
  const handling = Math.min(1.0, car.handlingBase + (upgrades.handling * 0.035));
  const nitroPower = car.nitroBase + (upgrades.nitro * 0.07);

  return { topSpeed, accel, handling, nitroPower };
}

export function calculateGearAndRpm(speedKmH: number, maxSpeed: number): { gear: number; rpm: number } {
  if (speedKmH <= 1) {
    return { gear: 1, rpm: 950 };
  }

  // 6 gears distributed across max speed
  const gearBrackets = [0.18, 0.35, 0.54, 0.72, 0.88, 1.25];
  const ratio = Math.max(0, speedKmH) / maxSpeed;
  let gear = 1;
  for (let i = 0; i < gearBrackets.length; i++) {
    if (ratio <= gearBrackets[i]) {
      gear = i + 1;
      break;
    }
  }
  if (gear > 6) gear = 6;

  const prevBracket = gear === 1 ? 0 : gearBrackets[gear - 2];
  const currentBracket = gearBrackets[gear - 1];
  const bracketProgress = Math.min(1, Math.max(0, (ratio - prevBracket) / (currentBracket - prevBracket)));

  // RPM from 2200 to 8200 per gear
  const rpm = Math.round(2200 + bracketProgress * 6000);

  return { gear, rpm };
}

export function updateCarPhysics(
  carState: PlayerCarState,
  input: InputState,
  perf: UpgradedPerformance,
  dt: number,
  roadHalfWidth: number = 18
): PlayerCarState {
  const clampedDt = Math.min(dt, 0.05);
  let { speed, nitroRemaining, x, z, steerAngle, rotationY, score, coinsEarned } = carState;

  let isNitroActive = false;
  let isBraking = false;
  let isDrifting = false;

  const effectiveMaxSpeed = input.nitro && nitroRemaining > 2 
    ? perf.topSpeed * perf.nitroPower 
    : perf.topSpeed;

  // Nitro consumption / regen
  if (input.nitro && nitroRemaining > 2 && (input.throttle || speed > 40)) {
    isNitroActive = true;
    nitroRemaining = Math.max(0, nitroRemaining - 28 * clampedDt);
  } else {
    // Passive slight regen
    nitroRemaining = Math.min(100, nitroRemaining + 4 * clampedDt);
  }

  // Throttle and Braking
  const accelRate = (perf.accel * (isNitroActive ? 2.2 : 1.0)) * 9.5; // in km/h/s
  const brakeRate = 240; // in km/h/s
  const dragRate = 35;   // natural deceleration

  if (input.throttle) {
    if (speed < effectiveMaxSpeed) {
      speed += accelRate * clampedDt;
      if (speed > effectiveMaxSpeed) speed = effectiveMaxSpeed;
    } else {
      // Natural settling if speed was higher than standard max
      speed -= dragRate * clampedDt;
    }
  } else if (input.brake) {
    isBraking = true;
    if (speed > 0) {
      speed -= brakeRate * clampedDt;
      if (speed < 0) speed = 0;
    } else if (speed >= -40) {
      // Reverse
      speed -= 40 * clampedDt;
    }
  } else {
    // Coasting / drag
    if (speed > 0) {
      speed -= dragRate * clampedDt;
      if (speed < 0) speed = 0;
    } else if (speed < 0) {
      speed += dragRate * clampedDt;
      if (speed > 0) speed = 0;
    }
  }

  // Steering
  const speedFactor = Math.min(1.2, Math.max(0.2, Math.abs(speed) / 100));
  const turnSpeed = perf.handling * 2.8;

  let targetSteer = 0;
  if (input.left) targetSteer -= 1;
  if (input.right) targetSteer += 1;

  // Smooth steer response
  steerAngle += (targetSteer - steerAngle) * Math.min(1, 14 * clampedDt);

  // Drift check: hard steering at high speed or handbrake
  if ((Math.abs(steerAngle) > 0.6 && speed > 110) || (input.handbrake && speed > 60)) {
    isDrifting = true;
    score += Math.round(speed * 0.4 * clampedDt * 10);
    // Drift charges nitro!
    nitroRemaining = Math.min(100, nitroRemaining + 14 * clampedDt);
  }

  // Calculate lateral movement
  const lateralSpeed = steerAngle * speed * (isDrifting ? 0.38 : 0.28) * turnSpeed;
  x += lateralSpeed * clampedDt;

  // Car visual yaw rotation while steering
  const targetRotY = -steerAngle * (isDrifting ? 0.35 : 0.18);
  rotationY += (targetRotY - rotationY) * Math.min(1, 12 * clampedDt);

  // Barrier collision and clamp
  const boundLimit = roadHalfWidth - 1.8;
  if (x > boundLimit) {
    x = boundLimit;
    speed = Math.max(speed * 0.94, 20); // scrape friction
  } else if (x < -boundLimit) {
    x = -boundLimit;
    speed = Math.max(speed * 0.94, 20);
  }

  // Move forward in track world (meters/s)
  const speedMps = (speed * 1000) / 3600;
  z -= speedMps * clampedDt;

  // Distance score
  if (speed > 0) {
    score += Math.round(speedMps * clampedDt * 2);
  }

  const { gear, rpm } = calculateGearAndRpm(speed, perf.topSpeed);

  return {
    ...carState,
    x,
    z,
    speed,
    steerAngle,
    rotationY,
    gear,
    rpm,
    nitroRemaining,
    isNitroActive,
    isBraking,
    isDrifting,
    score,
    coinsEarned,
  };
}
