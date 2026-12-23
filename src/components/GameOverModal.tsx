import React from 'react';
import { AlertTriangle, RotateCcw, Wrench, Home } from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';

interface GameOverModalProps {
  reason: string;
  onRetry: () => void;
  onOpenGarage: () => void;
  onExitTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  reason,
  onRetry,
  onOpenGarage,
  onExitTitle,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-none text-white font-sans">
      <div className="w-full max-w-sm bg-slate-950 border border-red-900/80 rounded-3xl p-6 md:p-8 flex flex-col items-center gap-5 shadow-[0_0_50px_rgba(239,68,68,0.3)] text-center">
        {/* Warning Icon */}
        <div className="w-16 h-16 rounded-2xl bg-red-950/80 border-2 border-red-500 flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.5)]">
          <AlertTriangle className="w-9 h-9 text-red-500" />
        </div>

        <div>
          <h2 className="text-2xl font-black italic tracking-wider text-red-500">
            RACE FAILED
          </h2>
          <p className="text-xs text-slate-400 mt-1">{reason || 'Car wrecked in collision'}</p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-col gap-2.5 w-full pt-2">
          {/* Retry */}
          <button
            type="button"
            data-start="true"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-black text-sm uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.5)] active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onRetry();
            }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>TRY AGAIN</span>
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
            <span>UPGRADE IN GARAGE</span>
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
