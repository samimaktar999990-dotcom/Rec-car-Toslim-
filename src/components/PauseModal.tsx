import React from 'react';
import { Play, RotateCcw, Home, Wrench } from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenGarage: () => void;
  onExitTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenGarage,
  onExitTitle,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-none text-white font-sans">
      <div className="w-full max-w-sm bg-slate-950 border border-slate-800 rounded-3xl p-6 flex flex-col items-center gap-5 shadow-2xl">
        <h2 className="text-2xl font-black italic tracking-wider text-amber-400">
          RACE PAUSED
        </h2>

        <div className="flex flex-col gap-2.5 w-full">
          {/* Resume */}
          <button
            type="button"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm uppercase flex items-center justify-center gap-2 shadow-lg active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onResume();
            }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>RESUME RACE</span>
          </button>

          {/* Restart */}
          <button
            type="button"
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm uppercase flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onRestart();
            }}
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>RESTART</span>
          </button>

          {/* Garage */}
          <button
            type="button"
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm uppercase flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
            onClick={() => {
              soundEngine.init();
              onOpenGarage();
            }}
          >
            <Wrench className="w-4 h-4 text-amber-400" />
            <span>GARAGE</span>
          </button>

          {/* Title Menu */}
          <button
            type="button"
            className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-white font-bold text-sm uppercase flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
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
