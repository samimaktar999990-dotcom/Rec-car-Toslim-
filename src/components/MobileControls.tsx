import React, { useCallback } from 'react';
import { ArrowLeft, ArrowRight, Zap, Disc } from 'lucide-react';
import { InputState } from '../types/game';
import { soundEngine } from '../audio/SoundEngine';

interface MobileControlsProps {
  onInput: (input: Partial<InputState>) => void;
  nitroRemaining: number;
  isNitroActive: boolean;
  isBraking: boolean;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onInput,
  nitroRemaining,
  isNitroActive,
  isBraking,
}) => {
  // Prevent context menus on long press
  const preventDefault = useCallback((e: React.SyntheticEvent) => {
    e.preventDefault();
  }, []);

  // Helper for press/release binding
  const bindAction = (key: keyof InputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      try {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      } catch {}
      soundEngine.init();
      onInput({ [key]: true });
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
      onInput({ [key]: false });
    },
    onPointerCancel: (e: React.PointerEvent) => {
      e.preventDefault();
      onInput({ [key]: false });
    },
    onContextMenu: preventDefault,
  });

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-30 flex flex-col justify-end p-2 md:p-6 pb-2 md:pb-4">
      {/* Bottom Main Drive Controls */}
      <div className="flex justify-between items-end w-full">
        {/* Left Hand: Steering cluster */}
        <div className="flex items-center gap-2 md:gap-3 pointer-events-auto touch-none">
          {/* Steer Left */}
          <button
            type="button"
            {...bindAction('left')}
            className="w-16 h-16 md:w-22 md:h-22 rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950/95 border-2 border-slate-600/80 text-white active:border-cyan-400 active:from-cyan-950/80 active:to-slate-950 active:scale-95 flex flex-col items-center justify-center shadow-2xl transition-all"
            aria-label="Steer Left"
          >
            <ArrowLeft className="w-7 h-7 md:w-9 md:h-9 text-cyan-400" />
            <span className="text-[9px] md:text-[10px] font-black tracking-wider text-slate-400">LEFT</span>
          </button>

          {/* Steer Right */}
          <button
            type="button"
            {...bindAction('right')}
            className="w-16 h-16 md:w-22 md:h-22 rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950/95 border-2 border-slate-600/80 text-white active:border-cyan-400 active:from-cyan-950/80 active:to-slate-950 active:scale-95 flex flex-col items-center justify-center shadow-2xl transition-all"
            aria-label="Steer Right"
          >
            <ArrowRight className="w-7 h-7 md:w-9 md:h-9 text-cyan-400" />
            <span className="text-[9px] md:text-[10px] font-black tracking-wider text-slate-400">RIGHT</span>
          </button>
        </div>

        {/* Right Hand: Nitro, Brake & Accelerator cluster */}
        <div className="flex items-end gap-2 md:gap-3 pointer-events-auto touch-none">
          {/* Nitro Button */}
          <button
            type="button"
            {...bindAction('nitro')}
            disabled={nitroRemaining <= 2}
            className={`w-14 h-14 md:w-18 md:h-18 rounded-2xl border-2 flex flex-col items-center justify-center shadow-2xl transition-all ${
              isNitroActive
                ? 'bg-cyan-500 border-cyan-200 text-black scale-105 shadow-[0_0_25px_rgba(0,240,255,0.8)]'
                : nitroRemaining > 2
                ? 'bg-gradient-to-b from-cyan-900/90 to-slate-950/95 border-cyan-500/80 text-cyan-400 active:scale-95'
                : 'bg-slate-900/60 border-slate-800 text-slate-600 opacity-50 cursor-not-allowed'
            }`}
            aria-label="Nitro Boost"
          >
            <Zap className="w-6 h-6 md:w-7 md:h-7 fill-current" />
            <span className="text-[8px] md:text-[9px] font-black tracking-wider">NITRO</span>
          </button>

          {/* Brake / Reverse Button */}
          <button
            type="button"
            {...bindAction('brake')}
            className={`w-15 h-17 md:w-20 md:h-22 rounded-2xl border-2 flex flex-col items-center justify-center shadow-2xl transition-all ${
              isBraking
                ? 'bg-red-600 border-red-300 text-white scale-95 shadow-[0_0_20px_rgba(239,68,68,0.8)]'
                : 'bg-gradient-to-b from-red-950/80 to-slate-950/95 border-red-700/80 text-red-400 active:scale-95'
            }`}
            aria-label="Brake or Reverse"
          >
            <Disc className="w-7 h-7 md:w-8 md:h-8" />
            <span className="text-[9px] md:text-[10px] font-black tracking-wider text-red-300">BRAKE</span>
          </button>

          {/* Forward / Accelerator Button (Primary Hero) */}
          <button
            type="button"
            {...bindAction('throttle')}
            className="w-18 h-21 md:w-24 md:h-28 rounded-2xl bg-gradient-to-b from-emerald-600 to-emerald-950 border-2 border-emerald-400 text-white active:from-emerald-500 active:to-emerald-900 active:scale-95 flex flex-col items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.35)] active:shadow-[0_0_35px_rgba(16,185,129,0.7)] transition-all"
            aria-label="Accelerate Forward"
          >
            <svg viewBox="0 0 24 24" className="w-8 h-8 md:w-10 md:h-10 fill-current">
              <path d="M12 4l-8 8h5v8h6v-8h5z" />
            </svg>
            <span className="text-[10px] md:text-xs font-black tracking-widest mt-0.5">DRIVE</span>
            <span className="text-[7px] md:text-[8px] font-semibold text-emerald-200 uppercase tracking-wider">Gas</span>
          </button>
        </div>
      </div>
    </div>
  );
};
