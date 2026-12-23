import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './three/GameEngine';
import { INITIAL_CARS, UPGRADE_PRICES } from './game/cars';
import { CarStats, CarUpgrades, GameMode, GameState, PlayerCarState, RaceSettings, TrackType, WeatherType } from './types/game';
import { HUD } from './components/HUD';
import { MobileControls } from './components/MobileControls';
import { TitleScreen } from './components/TitleScreen';
import { GarageModal } from './components/GarageModal';
import { PauseModal } from './components/PauseModal';
import { VictoryModal } from './components/VictoryModal';
import { GameOverModal } from './components/GameOverModal';
import { soundEngine } from './audio/SoundEngine';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // Persistent Player Storage State
  const [coins, setCoins] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('toslim_racing_coins');
      return saved ? parseInt(saved, 10) : 1000;
    } catch {
      return 1000;
    }
  });

  const [cars, setCars] = useState<CarStats[]>(() => {
    try {
      const saved = localStorage.getItem('toslim_racing_cars');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_CARS;
  });

  const [selectedCarId, setSelectedCarId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('toslim_selected_car');
      if (saved) return saved;
    } catch {}
    return 'apex_gtr'; // Red Apex GT-R main car!
  });

  const [customColor, setCustomColor] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('toslim_custom_color');
      if (saved) return saved;
    } catch {}
    return '#e60026';
  });

  const [upgrades, setUpgrades] = useState<CarUpgrades>(() => {
    try {
      const saved = localStorage.getItem('toslim_upgrades');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { engine: 0, accel: 0, handling: 0, nitro: 0 };
  });

  // Race Settings
  const [raceSettings, setRaceSettings] = useState<RaceSettings>({
    mode: 'career',
    track: 'city',
    weather: 'day',
    laps: 2,
    trafficDensity: 'medium',
    aiDifficulty: 'medium',
  });

  // Game Lifecycle State
  const [gameState, setGameState] = useState<GameState>('title');
  const [isGarageOpen, setIsGarageOpen] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Real-time HUD Player State (throttled updates from 3D engine)
  const [playerState, setPlayerState] = useState<PlayerCarState>({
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
    totalLaps: 2,
    lapStartTime: 0,
    currentLapTime: 0,
    bestLapTime: 0,
    position: 1,
    totalRacers: 6,
    progressPercent: 0,
  });

  // End of Race Metrics
  const [victoryStats, setVictoryStats] = useState<{ position: number; totalTime: number; coinsEarned: number }>({
    position: 1,
    totalTime: 0,
    coinsEarned: 0,
  });
  const [gameOverReason, setGameOverReason] = useState<string>('');

  // Persist coins and cars to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('toslim_racing_coins', coins.toString());
      localStorage.setItem('toslim_racing_cars', JSON.stringify(cars));
      localStorage.setItem('toslim_selected_car', selectedCarId);
      localStorage.setItem('toslim_custom_color', customColor);
      localStorage.setItem('toslim_upgrades', JSON.stringify(upgrades));
    } catch {}
  }, [coins, cars, selectedCarId, customColor, upgrades]);

  // Sync document.body.dataset.state for Ultra Mode verification
  useEffect(() => {
    document.body.dataset.state = gameState === 'victory' || gameState === 'gameover' ? 'gameover' : gameState;
  }, [gameState]);

  // Initialize 3D Scene once on mount with Live Title Showcase
  useEffect(() => {
    if (!canvasMountRef.current) return;

    const currentCar = cars.find((c) => c.id === selectedCarId) || cars[0];

    const engine = new GameEngine(
      canvasMountRef.current,
      currentCar,
      upgrades,
      customColor,
      raceSettings,
      {
        onStateUpdate: (st) => {
          setPlayerState(st);
        },
        onRaceFinish: (pos, time, earnedCoins) => {
          setCoins((prev) => prev + earnedCoins);
          setVictoryStats({ position: pos, totalTime: time, coinsEarned: earnedCoins });
          setGameState('victory');
        },
        onGameOver: (reason) => {
          setGameOverReason(reason);
          setGameState('gameover');
        },
      }
    );

    engineRef.current = engine;
    engine.startShowcase();

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setTimeout(() => {
        engine.startRace();
        setGameState('playing');
      }, 50);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Update 3D car mesh when car or paint color changes
  useEffect(() => {
    if (!engineRef.current) return;
    const currentCar = cars.find((c) => c.id === selectedCarId) || cars[0];
    engineRef.current.updateCarAndColor(currentCar, customColor);
  }, [selectedCarId, customColor, cars]);

  // Update upgrades in 3D physics
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.updateUpgrades(upgrades);
  }, [upgrades]);

  // Update track or weather in 3D scene
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.updateRaceSettings(raceSettings);
  }, [raceSettings]);

  // Launch 3D Race
  const startRace = useCallback(() => {
    soundEngine.init();
    if (engineRef.current) {
      engineRef.current.startRace();
    }
    setGameState('playing');
  }, []);

  // Global Keyboard Controls (WASD, Arrows, Space, Shift, C, P, Esc, R)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Audio activation on key
      soundEngine.init();

      if (gameState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          startRace();
          return;
        }
      }

      if (gameState === 'playing') {
        if (e.code === 'KeyW' || e.code === 'ArrowUp') {
          engineRef.current?.setInput({ throttle: true });
        } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
          engineRef.current?.setInput({ brake: true });
        } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
          engineRef.current?.setInput({ left: true });
        } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
          engineRef.current?.setInput({ right: true });
        } else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          e.preventDefault();
          engineRef.current?.setInput({ nitro: true });
        } else if (e.code === 'KeyC') {
          engineRef.current?.toggleCamera();
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          engineRef.current?.pause();
          setGameState('paused');
        } else if (e.code === 'KeyR') {
          startRace();
        } else if (e.code === 'KeyM') {
          const muted = soundEngine.toggleMute();
          setIsMuted(muted);
        } else if (e.code === 'KeyH') {
          soundEngine.playHorn();
        }
      } else if (gameState === 'paused') {
        if (e.code === 'KeyP' || e.code === 'Escape') {
          engineRef.current?.resume();
          setGameState('playing');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (gameState === 'playing') {
        if (e.code === 'KeyW' || e.code === 'ArrowUp') {
          engineRef.current?.setInput({ throttle: false });
        } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
          engineRef.current?.setInput({ brake: false });
        } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
          engineRef.current?.setInput({ left: false });
        } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
          engineRef.current?.setInput({ right: false });
        } else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          engineRef.current?.setInput({ nitro: false });
        }
      }
    };

    const handleBlur = () => {
      // Clear held inputs on window blur
      engineRef.current?.setInput({
        throttle: false,
        brake: false,
        left: false,
        right: false,
        nitro: false,
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [gameState, startRace]);

  // Mobile Input Dispatcher
  const handleMobileInput = (inp: Parameters<typeof MobileControls>[0]['onInput'] extends (input: infer U) => void ? U : never) => {
    engineRef.current?.setInput(inp);
  };

  // Upgrades
  const handleUpgrade = (type: keyof CarUpgrades) => {
    const lvl = upgrades[type];
    if (lvl >= 5) return;
    const cost = UPGRADE_PRICES[type][lvl];
    if (coins >= cost) {
      setCoins((c) => c - cost);
      setUpgrades((u) => ({ ...u, [type]: u[type] + 1 }));
      soundEngine.playBoostSound();
    }
  };

  // Unlock car
  const handleUnlockCar = (carId: string) => {
    const carToUnlock = cars.find((c) => c.id === carId);
    if (!carToUnlock || carToUnlock.unlocked) return;
    if (coins >= carToUnlock.price) {
      setCoins((c) => c - carToUnlock.price);
      setCars((prev) =>
        prev.map((c) => (c.id === carId ? { ...c, unlocked: true } : c))
      );
      setSelectedCarId(carId);
      setCustomColor(carToUnlock.color);
      soundEngine.playVictoryFanfare();
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black select-none font-sans">
      {/* Isolated Three.js WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        data-testid="three-canvas"
        className="absolute inset-0 w-full h-full z-0 cursor-crosshair"
      />

      {/* Title Screen Overlay */}
      {gameState === 'title' && (
        <TitleScreen
          onStartRace={startRace}
          onOpenGarage={() => setIsGarageOpen(true)}
          selectedMode={raceSettings.mode}
          onSelectMode={(mode) => setRaceSettings((s) => ({ ...s, mode }))}
          selectedTrack={raceSettings.track}
          onSelectTrack={(track) => setRaceSettings((s) => ({ ...s, track }))}
          selectedWeather={raceSettings.weather}
          onSelectWeather={(weather) => setRaceSettings((s) => ({ ...s, weather }))}
          coins={coins}
        />
      )}

      {/* Playing Race View: HUD + Multi-Touch Controls */}
      {gameState === 'playing' && (
        <>
          <HUD
            playerState={playerState}
            settings={raceSettings}
            isMuted={isMuted}
            onToggleMute={() => {
              const muted = soundEngine.toggleMute();
              setIsMuted(muted);
            }}
            onPause={() => {
              engineRef.current?.pause();
              setGameState('paused');
            }}
            onCameraSwitch={() => engineRef.current?.toggleCamera()}
          />
          <MobileControls
            onInput={handleMobileInput}
            nitroRemaining={playerState.nitroRemaining}
            isNitroActive={playerState.isNitroActive}
            isBraking={playerState.isBraking}
          />
        </>
      )}

      {/* Paused Modal */}
      {gameState === 'paused' && (
        <PauseModal
          onResume={() => {
            engineRef.current?.resume();
            setGameState('playing');
          }}
          onRestart={startRace}
          onOpenGarage={() => setIsGarageOpen(true)}
          onExitTitle={() => {
            if (engineRef.current) {
              engineRef.current.dispose();
              engineRef.current = null;
            }
            setGameState('title');
          }}
        />
      )}

      {/* Victory / Stage Clear Modal */}
      {gameState === 'victory' && (
        <VictoryModal
          position={victoryStats.position}
          totalTime={victoryStats.totalTime}
          coinsEarned={victoryStats.coinsEarned}
          onNextRace={startRace}
          onOpenGarage={() => setIsGarageOpen(true)}
          onExitTitle={() => {
            if (engineRef.current) {
              engineRef.current.dispose();
              engineRef.current = null;
            }
            setGameState('title');
          }}
        />
      )}

      {/* Game Over / Crash Modal */}
      {gameState === 'gameover' && (
        <GameOverModal
          reason={gameOverReason}
          onRetry={startRace}
          onOpenGarage={() => setIsGarageOpen(true)}
          onExitTitle={() => {
            if (engineRef.current) {
              engineRef.current.dispose();
              engineRef.current = null;
            }
            setGameState('title');
          }}
        />
      )}

      {/* Garage & Tuning Modal */}
      {isGarageOpen && (
        <GarageModal
          cars={cars}
          selectedCarId={selectedCarId}
          onSelectCar={(id) => {
            setSelectedCarId(id);
            const car = cars.find((c) => c.id === id);
            if (car) setCustomColor(car.color);
          }}
          onUnlockCar={handleUnlockCar}
          upgrades={upgrades}
          onUpgrade={handleUpgrade}
          customColor={customColor}
          onSelectColor={setCustomColor}
          coins={coins}
          onClose={() => setIsGarageOpen(false)}
        />
      )}
    </div>
  );
}
