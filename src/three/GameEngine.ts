import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BuiltCar, CarBuilder } from './CarBuilder';
import { BuiltTrack, TrackBuilder } from './TrackBuilder';
import { WeatherRig, WeatherSystem } from './WeatherSystem';
import { CarStats, CarUpgrades, CameraView, InputState, OpponentCar, PlayerCarState, RaceSettings } from '../types/game';
import { calculateUpgradedStats, updateCarPhysics } from '../game/physics';
import { soundEngine } from '../audio/SoundEngine';
import { INITIAL_CARS } from '../game/cars';

export interface GameEngineCallbacks {
  onStateUpdate: (state: PlayerCarState) => void;
  onRaceFinish: (position: number, totalTime: number, coins: number) => void;
  onGameOver: (reason: string) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;

  private playerCar: BuiltCar | null = null;
  private track: BuiltTrack | null = null;
  private weatherRig: WeatherRig | null = null;

  private aiCars: { data: OpponentCar; built: BuiltCar }[] = [];
  private trafficCars: { data: OpponentCar; built: BuiltCar }[] = [];

  private cameraView: CameraView = 'chase';
  private trauma: number = 0; // camera shake

  private playerState: PlayerCarState;
  private currentCar: CarStats;
  private currentUpgrades: CarUpgrades;
  private raceSettings: RaceSettings;
  private inputState: InputState;
  private callbacks: GameEngineCallbacks;

  private frameId: number = 0;
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private lastTime: number = 0;
  private raceStartTime: number = 0;

  // Reusable vectors for zero GC
  private _camTarget: THREE.Vector3 = new THREE.Vector3();
  private _camPos: THREE.Vector3 = new THREE.Vector3();

  constructor(
    container: HTMLElement,
    car: CarStats,
    upgrades: CarUpgrades,
    customColor: string,
    settings: RaceSettings,
    callbacks: GameEngineCallbacks
  ) {
    this.container = container;
    this.currentCar = car;
    this.currentUpgrades = upgrades;
    this.raceSettings = settings;
    this.callbacks = callbacks;

    this.inputState = {
      throttle: false,
      brake: false,
      left: false,
      right: false,
      nitro: false,
      handbrake: false,
    };

    this.playerState = {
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
      totalLaps: settings.laps,
      lapStartTime: 0,
      currentLapTime: 0,
      bestLapTime: 0,
      position: 1,
      totalRacers: 6,
      progressPercent: 0,
    };

    // Software WebGL Detection
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // Initialize Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      60,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      1200
    );

    // Studio Environment map
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Setup Track and Weather
    this.setupTrack();
    this.setupWeather();

    // Setup Player Car
    this.playerCar = CarBuilder.buildCar(this.currentCar, customColor);
    this.scene.add(this.playerCar.root);

    // Initial Camera Placement (immediately behind & elevated above the player car)
    const initDist = 9.2;
    const initHeight = 4.6;
    this._camPos.set(0, initHeight, initDist);
    this._camTarget.set(0, 1.35, -24);
    this.camera.position.copy(this._camPos);
    this.camera.lookAt(this._camTarget);
    this.camera.updateProjectionMatrix();

    // Setup AI and Traffic
    this.setupAICars();
    if (this.raceSettings.mode === 'traffic' || this.raceSettings.track === 'highway') {
      this.setupTrafficCars();
    }

    window.addEventListener('resize', this.onResize);
  }

  private setupTrack() {
    this.track = TrackBuilder.buildTrack(this.raceSettings.track, 2400);
    this.scene.add(this.track.group);
  }

  private setupWeather() {
    this.weatherRig = WeatherSystem.applyWeather(this.scene, this.raceSettings.weather, this.isSoftwareGl);
  }

  private setupAICars() {
    const aiConfigs = [
      { name: 'Apex Striker', carIdx: 1, lane: -6, zOffset: 12, speedBias: 0.94 },
      { name: 'Vortex Turbo', carIdx: 2, lane: 6, zOffset: 18, speedBias: 0.96 },
      { name: 'Shadow Racer', carIdx: 3, lane: -3, zOffset: 28, speedBias: 0.98 },
      { name: 'Thunder Bolt', carIdx: 4, lane: 3, zOffset: 36, speedBias: 0.93 },
      { name: 'Ignition GT', carIdx: 0, lane: 0, zOffset: 48, speedBias: 1.0 },
    ];

    aiConfigs.forEach((cfg, idx) => {
      const carStats = INITIAL_CARS[cfg.carIdx % INITIAL_CARS.length];
      const built = CarBuilder.buildCar(carStats);
      built.root.position.set(cfg.lane, 0, -cfg.zOffset);
      this.scene.add(built.root);

      const aiData: OpponentCar = {
        id: idx + 1,
        name: cfg.name,
        carIndex: cfg.carIdx,
        x: cfg.lane,
        y: 0,
        z: -cfg.zOffset,
        speed: 0,
        targetSpeed: carStats.topSpeedBase * cfg.speedBias,
        lane: cfg.lane,
        color: carStats.color,
        rotationY: 0,
      };

      this.aiCars.push({ data: aiData, built });
    });
  }

  private setupTrafficCars() {
    const trafficLanes = [-9, -4.5, 0, 4.5, 9];
    const count = this.raceSettings.mode === 'traffic' ? 18 : 8;

    for (let i = 0; i < count; i++) {
      const lane = trafficLanes[Math.floor(Math.random() * trafficLanes.length)];
      const zPos = -(120 + i * 110 + Math.random() * 40);
      const carStats = INITIAL_CARS[i % INITIAL_CARS.length];
      const built = CarBuilder.buildCar(carStats);
      built.root.position.set(lane, 0, zPos);
      this.scene.add(built.root);

      const trafficData: OpponentCar = {
        id: 100 + i,
        name: `Civilian ${i + 1}`,
        carIndex: i % INITIAL_CARS.length,
        x: lane,
        y: 0,
        z: zPos,
        speed: 80 + Math.random() * 40,
        targetSpeed: 90 + Math.random() * 30,
        lane,
        color: carStats.color,
        rotationY: 0,
        isTraffic: true,
      };

      this.trafficCars.push({ data: trafficData, built });
    }
  }

  private isRaceActive: boolean = false;

  public setInput(input: Partial<InputState>) {
    this.inputState = { ...this.inputState, ...input };
  }

  public toggleCamera() {
    if (this.cameraView === 'chase') {
      this.cameraView = 'cockpit';
    } else if (this.cameraView === 'cockpit') {
      this.cameraView = 'close';
    } else {
      this.cameraView = 'chase';
    }
  }

  public startShowcase() {
    this.isRaceActive = false;
    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.tick();
  }

  public startRace() {
    this.isRaceActive = true;
    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.raceStartTime = performance.now();

    this.playerState = {
      ...this.playerState,
      x: 0,
      y: 0,
      z: 0,
      speed: 0,
      currentLap: 1,
      lapStartTime: this.raceStartTime,
      currentLapTime: 0,
      bestLapTime: 0,
      coinsEarned: 0,
      health: 100,
      nitroRemaining: 100,
      position: this.aiCars.length + 1,
    };

    const initDist = 9.2;
    const initHeight = 4.6;
    this._camPos.set(0, initHeight, initDist);
    this._camTarget.set(0, 1.35, -24);
    this.camera.position.copy(this._camPos);
    this.camera.lookAt(this._camTarget);
    this.camera.updateProjectionMatrix();

    if (this.playerCar) {
      this.playerCar.root.position.set(0, 0, 0);
      this.playerCar.root.rotation.set(0, 0, 0);
    }

    this.tick();
  }

  public updateCarAndColor(car: CarStats, customColor: string) {
    this.currentCar = car;
    if (this.playerCar) {
      this.scene.remove(this.playerCar.root);
    }
    this.playerCar = CarBuilder.buildCar(car, customColor);
    this.scene.add(this.playerCar.root);
  }

  public updateUpgrades(upgrades: CarUpgrades) {
    this.currentUpgrades = upgrades;
  }

  public updateRaceSettings(settings: RaceSettings) {
    const trackChanged = settings.track !== this.raceSettings.track;
    const weatherChanged = settings.weather !== this.raceSettings.weather;
    this.raceSettings = settings;

    if (trackChanged && this.track) {
      this.scene.remove(this.track.group);
      this.setupTrack();
    }

    if (weatherChanged && this.weatherRig) {
      this.weatherRig.dispose();
      this.setupWeather();
    }
  }

  public start() {
    this.startRace();
  }

  public pause() {
    this.isPaused = true;
    soundEngine.stopAll();
  }

  public resume() {
    if (!this.isRunning) return;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.tick();
  }

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (!this.isRaceActive) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  private tick = () => {
    if (!this.isRunning || this.isPaused) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.isRaceActive) {
      // Title Showcase Turntable camera pan
      const angle = (now * 0.00035);
      this.camera.position.set(Math.sin(angle) * 7.5, 2.5, Math.cos(angle) * 7.5);
      this.camera.lookAt(0, 0.8, 0);
      this.renderer.render(this.scene, this.camera);
    } else {
      this.updateGame(dt);
      this.render();
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 60);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateGame(dt: number) {
    const perf = calculateUpgradedStats(this.currentCar, this.currentUpgrades);

    // Update Player Physics
    this.playerState = updateCarPhysics(
      this.playerState,
      this.inputState,
      perf,
      dt,
      this.track ? this.track.roadWidth / 2 : 14
    );

    // Update Track Pickups and Collisions
    if (this.track) {
      this.track.updateAnimation(this.playerState.z, dt);

      const pickupResult = this.track.checkPickups(this.playerState.x, this.playerState.z);
      if (pickupResult.collectedCoins > 0) {
        this.playerState.coinsEarned += pickupResult.collectedCoins * 25;
        this.playerState.score += pickupResult.collectedCoins * 100;
        soundEngine.playCoinSound();
      }

      if (pickupResult.hitBoostPad) {
        this.playerState.speed = Math.min(perf.topSpeed * 1.35, this.playerState.speed + 80);
        this.playerState.nitroRemaining = Math.min(100, this.playerState.nitroRemaining + 35);
        this.trauma = Math.min(1.0, this.trauma + 0.4);
        soundEngine.playBoostSound();
      }

      if (pickupResult.hitBarrier) {
        this.playerState.speed *= 0.55;
        this.playerState.health = Math.max(0, this.playerState.health - 15);
        this.trauma = Math.min(1.0, this.trauma + 0.6);
        soundEngine.playCollisionSound(1.0);

        if (this.playerState.health <= 0) {
          this.isRunning = false;
          soundEngine.stopAll();
          this.callbacks.onGameOver('Car totaled from barrier impact!');
          return;
        }
      }
    }

    // Sync 3D Player Mesh
    if (this.playerCar) {
      this.playerCar.root.position.set(this.playerState.x, 0, this.playerState.z);
      this.playerCar.root.rotation.y = this.playerState.rotationY;
      this.playerCar.updateAnimation(
        this.playerState.speed,
        this.playerState.steerAngle,
        this.playerState.isBraking,
        this.playerState.isNitroActive,
        dt
      );
    }

    // Update AI Opponents
    this.updateAICars(dt);

    // Update Traffic Cars
    this.updateTrafficCars(dt);

    // Check Player vs Other Cars Collisions
    this.checkCarCollisions();

    // Lap & Race Progress Logic
    this.updateRaceProgress();

    // Update Weather Rig
    if (this.weatherRig) {
      this.weatherRig.update(this.playerState.x, this.playerState.z, dt);
    }

    // Update Audio Engine
    soundEngine.updateEngineSound(
      this.playerState.rpm,
      this.playerState.speed,
      this.inputState.throttle,
      this.playerState.isNitroActive,
      this.playerState.isDrifting
    );

    // Decay Camera Trauma Shake
    this.trauma = Math.max(0, this.trauma - 1.8 * dt);

    // Update Camera Follow
    this.updateCamera(dt);

    // Notify React HUD
    this.callbacks.onStateUpdate({ ...this.playerState });
  }

  private updateAICars(dt: number) {
    this.aiCars.forEach(({ data, built }) => {
      // Accelerate towards target speed
      if (data.speed < data.targetSpeed) {
        data.speed += 45 * dt;
      }

      // Move forward
      const speedMps = (data.speed * 1000) / 3600;
      data.z -= speedMps * dt;

      // Subtle lane weaving for realism
      data.x = data.lane + Math.sin(data.z * 0.015) * 1.5;

      built.root.position.set(data.x, 0, data.z);
      built.updateAnimation(data.speed, 0, false, false, dt);
    });
  }

  private updateTrafficCars(dt: number) {
    this.trafficCars.forEach(({ data, built }) => {
      const speedMps = (data.speed * 1000) / 3600;
      data.z -= speedMps * dt;

      // If traffic car is far behind player, recycle ahead
      if (data.z > this.playerState.z + 50) {
        data.z = this.playerState.z - (400 + Math.random() * 200);
      }

      built.root.position.set(data.x, 0, data.z);
      built.updateAnimation(data.speed, 0, false, false, dt);
    });
  }

  private checkCarCollisions() {
    const allOpponents = [...this.aiCars, ...this.trafficCars];

    for (let i = 0; i < allOpponents.length; i++) {
      const opp = allOpponents[i].data;
      const dz = Math.abs(opp.z - this.playerState.z);
      const dx = Math.abs(opp.x - this.playerState.x);

      // Hitbox: length ~ 4.2m, width ~ 2.1m
      if (dz < 4.0 && dx < 2.0) {
        const relativeSpeed = Math.abs(this.playerState.speed - opp.speed);
        soundEngine.playCollisionSound(Math.min(1.2, relativeSpeed / 60));
        this.trauma = Math.min(1.0, this.trauma + 0.5);

        // Push apart
        if (this.playerState.x < opp.x) {
          this.playerState.x -= 0.8;
          opp.x += 0.8;
        } else {
          this.playerState.x += 0.8;
          opp.x -= 0.8;
        }

        // Speed impact penalty
        this.playerState.speed = Math.max(20, this.playerState.speed * 0.82);
        this.playerState.health = Math.max(0, this.playerState.health - 8);

        if (this.playerState.health <= 0) {
          this.isRunning = false;
          soundEngine.stopAll();
          this.callbacks.onGameOver('Vehicle destroyed in a high-speed collision!');
          return;
        }
      }
    }
  }

  private updateRaceProgress() {
    const totalTrack = this.track ? Math.abs(this.track.finishLineZ) : 2200;
    const currentZ = Math.abs(this.playerState.z);
    this.playerState.progressPercent = Math.min(100, Math.round((currentZ / totalTrack) * 100));

    // Live Lap timer
    const now = performance.now();
    this.playerState.currentLapTime = (now - this.playerState.lapStartTime) / 1000;

    // Position calculation (Player vs AI Rivals)
    let pos = 1;
    this.aiCars.forEach(({ data }) => {
      if (data.z < this.playerState.z) {
        pos++; // AI is ahead of player
      }
    });
    this.playerState.position = pos;
    this.playerState.totalRacers = this.aiCars.length + 1;

    // Check Finish Line
    if (this.track && this.playerState.z <= this.track.finishLineZ) {
      if (this.playerState.currentLap < this.playerState.totalLaps) {
        // Next Lap!
        this.playerState.currentLap++;
        this.playerState.bestLapTime = this.playerState.bestLapTime === 0
          ? this.playerState.currentLapTime
          : Math.min(this.playerState.bestLapTime, this.playerState.currentLapTime);
        this.playerState.lapStartTime = performance.now();
        // Reset player Z back to start gantry
        this.playerState.z = 0;
        this.aiCars.forEach(({ data }) => {
          data.z = -(Math.random() * 40);
        });
      } else {
        // Race Finished!
        this.isRunning = false;
        soundEngine.stopAll();
        soundEngine.playVictoryFanfare();
        const totalRaceTime = (performance.now() - this.raceStartTime) / 1000;
        const rewardCoins = (7 - this.playerState.position) * 350 + this.playerState.coinsEarned;
        this.callbacks.onRaceFinish(this.playerState.position, totalRaceTime, rewardCoins);
      }
    }
  }

  private updateCamera(dt: number) {
    if (!this.playerCar) return;

    const pX = this.playerState.x;
    const pY = 0.5;
    const pZ = this.playerState.z;
    const speed = this.playerState.speed;

    // Trauma shake offset
    const shake = this.trauma * this.trauma * 0.45;
    const shakeX = (Math.random() * 2 - 1) * shake;
    const shakeY = (Math.random() * 2 - 1) * shake;

    if (this.cameraView === 'cockpit') {
      // First-person hood/cockpit view
      this._camPos.set(pX + shakeX * 0.2, 1.42 + shakeY * 0.2, pZ - 0.6);
      this._camTarget.set(pX, 1.25, pZ - 28);
      this.camera.fov = 70 + (this.playerState.isNitroActive ? 12 : 0);
    } else if (this.cameraView === 'close') {
      // Low aggressive chase view
      this._camPos.set(pX * 0.85 + shakeX, 2.9 + shakeY, pZ + 6.4);
      this._camTarget.set(pX * 0.5, 1.35, pZ - 20);
      this.camera.fov = 65 + (this.playerState.isNitroActive ? 10 : 0);
    } else {
      // Standard Third-person chase camera elevated over roof & spoiler
      const dist = 9.2 + Math.min(2.5, (speed / 300) * 2.5);
      const height = 4.5 + Math.min(1.0, (speed / 300) * 1.0);

      const targetCamX = pX * 0.7 + shakeX;
      const targetCamY = pY + height + shakeY;
      const targetCamZ = pZ + dist;

      // Exponential smooth damping
      this._camPos.x += (targetCamX - this._camPos.x) * Math.min(1, 14 * dt);
      this._camPos.y += (targetCamY - this._camPos.y) * Math.min(1, 14 * dt);
      this._camPos.z += (targetCamZ - this._camPos.z) * Math.min(1, 18 * dt);

      this._camTarget.set(pX * 0.5, pY + 1.35, pZ - 26);
      this.camera.fov = 62 + (this.playerState.isNitroActive ? 12 : (speed / 300) * 6);
    }

    this.camera.position.copy(this._camPos);
    this.camera.lookAt(this._camTarget);
    this.camera.updateProjectionMatrix();
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    this.isRunning = false;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    soundEngine.stopAll();

    if (this.weatherRig) {
      this.weatherRig.dispose();
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
