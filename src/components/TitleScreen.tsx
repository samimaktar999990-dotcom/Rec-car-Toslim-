import React from 'react';
import { Play, Wrench, Trophy, Flame, Gauge, CloudRain, Sun, Sunset, Moon, CloudFog } from 'lucide-react';
import { GameMode, TrackType, WeatherType } from '../types/game';
import { soundEngine } from '../audio/SoundEngine';

interface TitleScreenProps {
  onStartRace: () => void;
  onOpenGarage: () => void;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  selectedTrack: TrackType;
  onSelectTrack: (track: TrackType) => void;
  selectedWeather: WeatherType;
  onSelectWeather: (weather: WeatherType) => void;
  coins: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartRace,
  onOpenGarage,
  selectedMode,
  onSelectMode,
  selectedTrack,
  onSelectTrack,
  selectedWeather,
  onSelectWeather,
  coins,
}) => {
  const modes: { id: GameMode; label: string; icon: string }[] = [
    { id: 'career', label: 'Career Mode', icon: '🏆' },
    { id: 'quick_race', label: 'Quick Race', icon: '⚡' },
    { id: 'traffic', label: 'Traffic Racing', icon: '🚗' },
    { id: 'time_trial', label: 'Time Trial', icon: '⏱️' },
    { id: 'championship', label: 'Championship', icon: '👑' },
  ];

  const tracks: { id: TrackType; label: string; desc: string }[] = [
    { id: 'city', label: 'City Circuit', desc: 'Neon skyscrapers & streetlights' },
    { id: 'highway', label: 'Express Highway', desc: 'High-speed tunnels & flyovers' },
    { id: 'mountain', label: 'Mountain Pass', desc: 'Rock canyons & winding turns' },
  ];

  const weathers: { id: WeatherType; label: string; icon: React.ReactNode }[] = [
    { id: 'day', label: 'Day', icon: <Sun className="w-4 h-4 text-amber-400" /> },
    { id: 'sunset', label: 'Sunset', icon: <Sunset className="w-4 h-4 text-orange-400" /> },
    { id: 'night', label: 'Night', icon: <Moon className="w-4 h-4 text-indigo-400" /> },
    { id: 'rain', label: 'Rain', icon: <CloudRain className="w-4 h-4 text-blue-400" /> },
    { id: 'fog', label: 'Fog', icon: <CloudFog className="w-4 h-4 text-slate-300" /> },
  ];

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between p-4 md:p-8 bg-gradient-to-b from-black/80 via-slate-950/85 to-black/95 text-white overflow-y-auto font-sans">
      {/* Top Header Lockup & Coins */}
      <div className="flex justify-between items-start w-full max-w-6xl mx-auto">
        <div className="flex flex-col">
          {/* Bespoke Title Logo */}
          <div className="flex items-center gap-2">
            <Flame className="w-8 h-8 text-red-500 fill-red-500/20" />
            <h1 className="text-3xl md:text-5xl font-black italic tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400 drop-shadow-[0_2px_10px_rgba(239,68,68,0.5)]">
              TOSLIM RACING 3D
            </h1>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs md:text-sm font-extrabold tracking-widest text-cyan-400 uppercase">
              Ultimate Race Master
            </span>
            <span className="text-[11px] font-semibold text-slate-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-700">
              BY TOSLIM GAMER
            </span>
          </div>
        </div>

        {/* Garage & Coin Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-amber-950/80 border border-amber-500/80 rounded-xl px-3.5 py-1.5 shadow-lg">
            <span className="text-amber-400 font-bold text-sm">🪙</span>
            <span className="text-base font-black text-amber-300 font-mono tabular-nums">{coins}</span>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm shadow-xl transition-all active:scale-95"
            onClick={() => {
              soundEngine.init();
              onOpenGarage();
            }}
          >
            <Wrench className="w-4 h-4 text-cyan-400" />
            <span>GARAGE</span>
          </button>
        </div>
      </div>

      {/* Center Setup Panels */}
      <div className="w-full max-w-5xl mx-auto my-auto py-4 flex flex-col gap-5">
        {/* Mode Selector */}
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
            Select Game Mode
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedMode === m.id
                    ? 'bg-red-950/80 border-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)] scale-102'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                }`}
                onClick={() => {
                  soundEngine.init();
                  onSelectMode(m.id);
                }}
              >
                <span className="text-2xl mb-1">{m.icon}</span>
                <span className="text-xs font-black tracking-wide">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Track & Weather Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tracks */}
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
              Select Racing Circuit
            </label>
            <div className="flex flex-col gap-2">
              {tracks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    selectedTrack === t.id
                      ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                  }`}
                  onClick={() => {
                    soundEngine.init();
                    onSelectTrack(t.id);
                  }}
                >
                  <div>
                    <div className="text-sm font-black">{t.label}</div>
                    <div className="text-xs text-slate-400">{t.desc}</div>
                  </div>
                  <Gauge className={`w-5 h-5 ${selectedTrack === t.id ? 'text-cyan-400' : 'text-slate-600'}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Weather */}
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
              Atmosphere & Weather
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {weathers.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                    selectedWeather === w.id
                      ? 'bg-amber-950/80 border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                  }`}
                  onClick={() => {
                    soundEngine.init();
                    onSelectWeather(w.id);
                  }}
                >
                  {w.icon}
                  <span className="text-xs font-black">{w.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Start CTA & Control hints */}
      <div className="flex flex-col items-center gap-3 w-full max-w-xl mx-auto pt-2">
        <button
          type="button"
          data-start="true"
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-black font-black text-xl tracking-wider uppercase flex items-center justify-center gap-3 shadow-[0_0_35px_rgba(239,68,68,0.7)] active:scale-98 transition-all cursor-pointer"
          onClick={() => {
            soundEngine.init();
            onStartRace();
          }}
        >
          <Play className="w-6 h-6 fill-current" />
          <span>START RACE</span>
        </button>

        <p className="text-[11px] text-slate-400 text-center font-mono">
          WASD or Arrows Drive · Space Nitro · C Camera · P Pause · Full Mobile Multi-Touch Supported
        </p>
      </div>
    </div>
  );
};
