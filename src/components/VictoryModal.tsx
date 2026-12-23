import React from 'react';
import { Trophy, Coins, RotateCcw, ArrowRight, Wrench, Home } from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';

interface VictoryModalProps {
  position: number;
  totalTime: number;
  coinsEarned: number;
  onNextRace: () => void;
  onOpenGarage: () => void;
  onExitTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  position,
  totalTime,
  coinsEarned,
  onNextRace,
  onOpenGarage,
  onExitTitle,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const getPositionTitle = (pos: number) => {
    if (pos === 1) return { label: '1ST PLACE CHAMPION!', color: 'text-amber-400' };
    if (pos === 2) return { label: '2ND PLACE RUNNER UP', color: 'text-slate-300' };
    if (pos === 3) return { label: '3RD PLACE PODIUM', color: 'text-amber-600' };
    return { label: `FINISHED ${pos}TH`, color: 'text-cyan-400' };
  };

  const posInfo = getPositionTitle(position);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-none text-white font-sans">
      <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col items-center gap-5 shadow-[0_0_50px_rgba(234,179,8,0.25)] text-center">
        {/* Trophy Emblem */}
        <div className="w-18 h-18 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.5)]">
          <Trophy className="w-10 h-10 text-amber-400 fill-amber-400/30" />
        </div>

        <div>
          <h2 className="text-xs font-bold text-slate-400 tracking-widest uppercase">
            RACE COMPLETE
          </h2>
          <div className={`text-2xl font-black italic mt-0.5 tracking-wider ${posInfo.color}`}>
            {posInfo.label}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 w-full bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              FINISH TIME
            </span>
            <span className="text-xl font-black text-white font-mono tabular-nums mt-0.5">
              {formatTime(totalTime)}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              COINS REWARD
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-xl font-black text-amber-300 font-mono tabular-nums">
                +{coinsEarned}
              </span>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-col gap-2.5 w-full pt-2">
          {/* Next Race */}
          <button
            type="button"
            data-start="true"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 hover:from-amber-400 hover:to-red-400 text-black font-black text-base uppercase flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(245,158,11,0.5)] active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onNextRace();
            }}
          >
            <span>NEXT RACE</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Upgrade in Garage */}
          <button
            type="button"
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm uppercase flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onOpenGarage();
            }}
          >
            <Wrench className="w-4 h-4 text-cyan-400" />
            <span>TUNE IN GARAGE</span>
          </button>

          {/* Main Menu */}
          <button
            type="button"
            className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-white font-bold text-xs uppercase flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onExitTitle();
            }}
          >
            <Home className="w-4 h-4" />
            <span>MAIN MENU</span>
          </button>
        </div>
      </div>
    </div>
  );
};
