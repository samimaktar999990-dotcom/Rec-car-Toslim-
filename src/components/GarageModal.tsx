import React from 'react';
import { X, Lock, Check, Zap, Gauge, Wind, Shield, Coins } from 'lucide-react';
import { CarStats, CarUpgrades } from '../types/game';
import { AVAILABLE_COLORS, UPGRADE_PRICES } from '../game/cars';
import { soundEngine } from '../audio/SoundEngine';

interface GarageModalProps {
  cars: CarStats[];
  selectedCarId: string;
  onSelectCar: (carId: string) => void;
  onUnlockCar: (carId: string) => void;
  upgrades: CarUpgrades;
  onUpgrade: (type: keyof CarUpgrades) => void;
  customColor: string;
  onSelectColor: (hex: string) => void;
  coins: number;
  onClose: () => void;
}

export const GarageModal: React.FC<GarageModalProps> = ({
  cars,
  selectedCarId,
  onSelectCar,
  onUnlockCar,
  upgrades,
  onUpgrade,
  customColor,
  onSelectColor,
  coins,
  onClose,
}) => {
  const currentCar = cars.find((c) => c.id === selectedCarId) || cars[0];

  const getUpgradeCost = (type: keyof CarUpgrades) => {
    const level = upgrades[type];
    if (level >= 5) return null;
    return UPGRADE_PRICES[type][level];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/90 backdrop-blur-none text-white font-sans overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl p-4 md:p-8 flex flex-col gap-6 shadow-2xl relative my-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-black italic tracking-wider text-cyan-400">
              GARAGE & TUNING
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              Upgrade vehicles, customize liveries, and unlock elite racing machines
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-950 border border-amber-600 rounded-xl px-3 py-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-black text-amber-300 font-mono tabular-nums">{coins}</span>
            </div>

            <button
              type="button"
              className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              onClick={onClose}
              aria-label="Close Garage"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Car Selection Strip */}
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
            Select Supercar
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {cars.map((car) => {
              const isSelected = car.id === selectedCarId;
              return (
                <button
                  key={car.id}
                  type="button"
                  className={`relative p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.35)] scale-102'
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-900/60'
                  }`}
                  onClick={() => {
                    soundEngine.init();
                    if (car.unlocked) {
                      onSelectCar(car.id);
                    } else if (coins >= car.price) {
                      onUnlockCar(car.id);
                    }
                  }}
                >
                  <div>
                    <div className="text-sm font-black leading-tight">{car.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{car.tagline}</div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div
                      className="w-5 h-5 rounded-full border border-white/20 shadow-inner"
                      style={{ backgroundColor: car.color }}
                    />
                    {car.unlocked ? (
                      isSelected ? (
                        <span className="text-[10px] font-bold text-cyan-400 flex items-center gap-0.5">
                          <Check className="w-3.5 h-3.5" /> ACTIVE
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400">EQUIP</span>
                      )
                    ) : (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                        <Lock className="w-3.5 h-3.5" />
                        <span>{car.price}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Car Details & Paint Color Picker */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 md:p-6">
          {/* Left: Active Specs */}
          <div className="flex flex-col justify-between gap-4">
            <div>
              <div className="text-xl font-black text-white">{currentCar.name}</div>
              <div className="text-xs text-cyan-400 mt-0.5">{currentCar.tagline}</div>
            </div>

            {/* Custom Color Swatches */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Custom Paint Finish
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      customColor === col.hex ? 'border-white scale-115 shadow-lg' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    onClick={() => {
                      soundEngine.init();
                      onSelectColor(col.hex);
                    }}
                    title={col.name}
                    aria-label={`Select ${col.name}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Performance Upgrades */}
          <div className="flex flex-col gap-3">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Performance Upgrades (Max Lvl 5)
            </label>

            {/* Upgrade Rows */}
            {(['engine', 'accel', 'handling', 'nitro'] as (keyof CarUpgrades)[]).map((type) => {
              const lvl = upgrades[type];
              const cost = getUpgradeCost(type);
              const canAfford = cost !== null && coins >= cost;

              const labels: Record<keyof CarUpgrades, { title: string; icon: React.ReactNode }> = {
                engine: { title: 'Top Speed', icon: <Gauge className="w-4 h-4 text-cyan-400" /> },
                accel: { title: 'Acceleration', icon: <Wind className="w-4 h-4 text-emerald-400" /> },
                handling: { title: 'Handling / Grip', icon: <Shield className="w-4 h-4 text-amber-400" /> },
                nitro: { title: 'Nitro Boost', icon: <Zap className="w-4 h-4 text-indigo-400" /> },
              };

              return (
                <div key={type} className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2.5">
                    {labels[type].icon}
                    <div>
                      <div className="text-xs font-bold text-white">{labels[type].title}</div>
                      <div className="flex gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map((step) => (
                          <div
                            key={step}
                            className={`w-4 h-1.5 rounded-sm ${
                              step <= lvl ? 'bg-cyan-400 shadow-[0_0_5px_#00f0ff]' : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {cost !== null ? (
                    <button
                      type="button"
                      disabled={!canAfford}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1 transition-all ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md active:scale-95 cursor-pointer'
                          : 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
                      }`}
                      onClick={() => {
                        soundEngine.init();
                        onUpgrade(type);
                      }}
                    >
                      <Coins className="w-3.5 h-3.5" />
                      <span>{cost}</span>
                    </button>
                  ) : (
                    <span className="text-[10px] font-black text-emerald-400 px-2 py-1 rounded bg-emerald-950/60 border border-emerald-800">
                      MAX
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Ready / Confirm Button */}
        <button
          type="button"
          className="w-full py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-base tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(6,182,212,0.5)] active:scale-98 transition-all cursor-pointer"
          onClick={onClose}
        >
          <Check className="w-5 h-5" />
          <span>APPLY & RETURN</span>
        </button>
      </div>
    </div>
  );
};
