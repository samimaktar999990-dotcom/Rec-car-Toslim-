import React from 'react';
import { Pause, Volume2, VolumeX, Coins, Zap, ShieldAlert, Camera } from 'lucide-react';
import { PlayerCarState, RaceSettings } from '../types/game';
import { soundEngine } from '../audio/SoundEngine';

interface HUDProps {
  playerState: PlayerCarState;
  settings: RaceSettings;
  isMuted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onCameraSwitch: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  playerState,
  settings,
  isMuted,
  onToggleMute,
  onPause,
  onCameraSwitch,
}) => {
  const speedInt = Math.max(0, Math.round(playerState.speed));
  const rpmPercent = Math.min(100, Math.round((playerState.rpm / 8500) * 100));

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-20 flex flex-col justify-between p-2 md:p-6 font-mono">
      {/* Top Bar Header */}
      <div className="flex justify-between items-start w-full">
        {/* Top Left: Race Status Cluster */}
        <div className="flex flex-col gap-1">
          {/* Position & Lap Capsule */}
          <div className="flex items-center gap-2 bg-slate-950/85 border border-slate-700/80 rounded-xl px-2.5 py-1 md:px-3 md:py-1.5 shadow-xl">
            {settings.mode !== 'traffic' && (
              <div className="flex items-baseline gap-1 pr-2 border-r border-slate-700">
                <span className="text-[10px] md:text-xs text-slate-400 font-bold uppercase">POS</span>
                <span className="text-lg md:text-xl font-black text-amber-400 tabular-nums">
                  {playerState.position}
                </span>
                <span className="text-[9px] md:text-[10px] text-slate-500">/{playerState.totalRacers}</span>
              </div>
            )}

            <div className="flex items-baseline gap-1">
              <span className="text-[10px] md:text-xs text-slate-400 font-bold uppercase">LAP</span>
              <span className="text-sm md:text-base font-black text-cyan-400 tabular-nums">
                {playerState.currentLap}
              </span>
              <span className="text-[9px] md:text-[10px] text-slate-500">/{playerState.totalLaps}</span>
            </div>
          </div>

          {/* Lap Timer & Best */}
          <div className="flex items-center gap-2 bg-slate-950/75 border border-slate-800/80 rounded-lg px-2 py-0.5 text-[11px] md:text-xs">
            <span className="text-slate-400">TIME:</span>
            <span className="font-bold text-white tabular-nums">
              {formatTime(playerState.currentLapTime)}
            </span>
            {playerState.bestLapTime > 0 && (
              <span className="text-emerald-400 text-[10px] tabular-nums hidden sm:inline">
                BEST: {formatTime(playerState.bestLapTime)}
              </span>
            )}
          </div>
        </div>

        {/* Top Right: Coins, Horn, Camera, Mute, Pause Cluster in ONE clean bar */}
        <div className="flex items-center gap-1.5 md:gap-2 pointer-events-auto">
          {/* Coin Badge */}
          <div className="flex items-center gap-1 bg-amber-950/85 border border-amber-600/80 rounded-xl px-2.5 py-1 md:px-3 md:py-1.5 shadow-lg">
            <Coins className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30" />
            <span className="text-xs md:text-sm font-black text-amber-300 tabular-nums">
              {playerState.coinsEarned}
            </span>
          </div>

          {/* Horn Button */}
          <button
            type="button"
            className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-950/85 border border-slate-700/80 text-yellow-400 hover:text-yellow-300 flex items-center justify-center active:scale-95 shadow-lg transition-transform"
            onClick={() => {
              soundEngine.init();
              soundEngine.playHorn();
            }}
            aria-label="Sound Horn"
            title="Horn"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M4 10v4h3l4 4V6L7 10H4zm13.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM15 4.5v2.06c2.89.86 5 3.54 5 6.44s-2.11 5.58-5 6.44V21.5c4.01-.91 7-4.49 7-8.5s-2.99-7.59-7-8.5z" />
            </svg>
          </button>

          {/* Camera Button */}
          <button
            type="button"
            className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-950/85 border border-slate-700/80 text-cyan-400 hover:text-cyan-300 flex items-center justify-center active:scale-95 shadow-lg transition-transform"
            onClick={onCameraSwitch}
            aria-label="Switch Camera View"
            title="Switch Camera"
          >
            <Camera className="w-4 h-4" />
          </button>

          {/* Mute Button */}
          <button
            type="button"
            className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-950/85 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center active:scale-95 shadow-lg transition-transform"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            title="Mute Audio"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          {/* Pause Button */}
          <button
            type="button"
            className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-950/85 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center active:scale-95 shadow-lg transition-transform"
            onClick={onPause}
            aria-label="Pause Game"
            title="Pause"
          >
            <Pause className="w-4 h-4 text-amber-400 fill-current" />
          </button>
        </div>
      </div>

      {/* Center High-Tech Speedometer & Tachometer Cluster (Bottom Center) */}
      <div className="flex flex-col items-center justify-center w-full pb-0.5 md:pb-2">
        {/* Speed & Gear Gauge */}
        <div className="flex flex-col items-center bg-slate-950/90 border border-cyan-500/40 rounded-xl md:rounded-2xl px-3 py-1 md:px-6 md:py-2 shadow-[0_0_20px_rgba(0,0,0,0.8)] backdrop-blur-none max-w-[200px] md:max-w-[280px]">
          <div className="flex items-baseline gap-1.5 md:gap-2">
            <span className="text-2xl md:text-5xl font-black text-white tabular-nums tracking-tight">
              {speedInt}
            </span>
            <span className="text-[10px] md:text-xs font-black text-cyan-400 tracking-wider">KM/H</span>
            <div className="ml-1.5 md:ml-3 px-1.5 md:px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-300 font-bold text-[9px] md:text-xs">
              GEAR {playerState.gear}
            </div>
          </div>

          {/* RPM Arc Bar */}
          <div className="w-28 md:w-56 h-1.5 md:h-2 bg-slate-800 rounded-full mt-0.5 md:mt-1 overflow-hidden flex">
            <div
              className={`h-full transition-all duration-75 ${
                rpmPercent > 85 ? 'bg-red-500' : rpmPercent > 65 ? 'bg-amber-400' : 'bg-cyan-400'
              }`}
              style={{ width: `${rpmPercent}%` }}
            />
          </div>

          {/* Nitro Gauge */}
          <div className="flex items-center gap-1.5 mt-1 md:mt-2 w-full">
            <Zap className={`w-3 h-3 md:w-3.5 md:h-3.5 ${playerState.isNitroActive ? 'text-cyan-300 animate-pulse' : 'text-cyan-500'}`} />
            <div className="flex-1 h-1.5 md:h-2.5 bg-slate-800 rounded-full overflow-hidden border border-cyan-900">
              <div
                className={`h-full transition-all duration-75 ${
                  playerState.isNitroActive
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_10px_#00f0ff]'
                    : 'bg-cyan-500'
                }`}
                style={{ width: `${Math.round(playerState.nitroRemaining)}%` }}
              />
            </div>
            <span className="text-[9px] md:text-[10px] font-bold text-cyan-400 tabular-nums">
              {Math.round(playerState.nitroRemaining)}%
            </span>
          </div>

          {/* Vehicle Damage / Health Bar */}
          {playerState.health < 100 && (
            <div className="flex items-center gap-1.5 mt-1 w-full">
              <ShieldAlert className="w-3 h-3 text-red-400" />
              <div className="flex-1 h-1 md:h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all duration-100"
                  style={{ width: `${playerState.health}%` }}
                />
              </div>
              <span className="text-[8px] md:text-[9px] font-bold text-red-400 tabular-nums">
                {playerState.health}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
