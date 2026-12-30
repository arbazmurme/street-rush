import React from 'react';
import { ArrowLeft, Check, Wrench } from 'lucide-react';
import { CAR_SPECS } from '../game/vehicles/carSpecs';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';

function StatBar({ label, value, max = 100 }) {
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-1">
        <span className="text-zinc-400">{label}</span>
        <span className="font-display font-bold text-white">{value}</span>
      </div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full"
          style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}

export function CarSelection() {
  const selectedCarId = useGameStore((s) => s.selectedCarId);
  const selectCar = useGameStore((s) => s.selectCar);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none bg-gradient-to-r from-zinc-950/90 via-zinc-950/40 to-transparent">
      {/* Header */}
      <div className="flex items-center justify-between pointer-events-auto">
        <button
          onClick={() => {
            audioService.playUiClick();
            setScreen('menu');
          }}
          className="px-4 py-2.5 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 border border-white/10 text-white font-display font-semibold text-sm flex items-center gap-2 transition"
        >
          <ArrowLeft className="w-4 h-4 text-orange-400" /> BACK TO MENU
        </button>

        <h2 className="font-display text-2xl md:text-3xl font-bold tracking-wider text-white">
          CAR <span className="text-orange-500">SELECTION</span>
        </h2>

        <button
          onClick={() => {
            audioService.playUiClick();
            setScreen('garage');
          }}
          className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-display font-bold text-sm flex items-center gap-2 transition"
        >
          <Wrench className="w-4 h-4" /> CUSTOMIZE IN GARAGE
        </button>
      </div>

      {/* Car List */}
      <div className="w-full max-w-md space-y-3 my-auto pointer-events-auto max-h-[75vh] overflow-y-auto pr-1">
        {CAR_SPECS.map((car) => {
          const isSelected = car.id === selectedCarId;
          return (
            <div
              key={car.id}
              onClick={() => {
                audioService.playUiClick();
                selectCar(car.id);
              }}
              className={`p-4 rounded-2xl border cursor-pointer transition backdrop-blur-md ${
                isSelected
                  ? 'bg-zinc-900/95 border-orange-500 shadow-lg shadow-orange-500/10'
                  : 'bg-zinc-950/80 border-white/10 hover:border-white/30'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-[10px] tracking-widest text-orange-400 font-bold">
                    {car.brand} • {car.category}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{car.name}</h3>
                </div>
                {isSelected && (
                  <span className="px-2.5 py-1 rounded-full bg-orange-500 text-zinc-950 font-display text-[11px] font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> SELECTED
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 mb-3">{car.description}</p>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <StatBar label="TOP SPEED (KM/H)" value={car.stats.topSpeed} max={370} />
                <StatBar label="ACCELERATION" value={car.stats.acceleration} />
                <StatBar label="HANDLING" value={car.stats.handling} />
                <StatBar label="NITRO POWER" value={car.stats.nitroPower} />
              </div>
            </div>
          );
        })}
      </div>

      <div />
    </div>
  );
}
