import React from 'react';
import { ArrowLeft, Play, Sparkles, Zap } from 'lucide-react';
import { PAINT_PRESETS, RIM_PRESETS, getCarSpec } from '../game/vehicles/carSpecs';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';

export function Garage() {
  const selectedCarId = useGameStore((s) => s.selectedCarId);
  const customization = useGameStore((s) => s.customizations[s.selectedCarId]);
  const playerStats = useGameStore((s) => s.playerStats);
  const updateCustomization = useGameStore((s) => s.updateCustomization);
  const upgradeCarPart = useGameStore((s) => s.upgradeCarPart);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);
  const gameMode = useGameStore((s) => s.gameMode);

  const car = getCarSpec(selectedCarId);

  const upgrades = [
    { key: 'engineLevel', label: 'TWIN-TURBO ENGINE', desc: '+10% Top Speed & Torque', cost: 4000 },
    { key: 'nitroLevel', label: 'NITROUS OXIDE KIT', desc: '+15% Boost & Capacity', cost: 3500 },
    { key: 'handlingLevel', label: 'RACE SUSPENSION', desc: '+8% Cornering Grip', cost: 3000 },
  ];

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
          <ArrowLeft className="w-4 h-4 text-orange-400" /> BACK
        </button>

        <div className="text-center">
          <div className="text-[10px] tracking-widest text-orange-400 font-bold">PERFORMANCE & STYLING</div>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white">{car.name} GARAGE</h2>
        </div>

        <div className="bg-zinc-900/85 border border-white/10 rounded-xl px-4 py-2 text-right">
          <div className="text-[10px] tracking-widest text-zinc-400">CREDITS</div>
          <div className="font-display text-lg font-bold text-orange-400">
            ${playerStats.credits.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Left Tuning Panel */}
      <div className="w-full max-w-md bg-zinc-950/85 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-5 pointer-events-auto max-h-[75vh] overflow-y-auto">
        {/* Paint Colors */}
        <div>
          <div className="text-xs font-display font-bold tracking-wider text-zinc-300 mb-2.5">
            BODY PAINT FINISH
          </div>
          <div className="flex flex-wrap gap-2.5">
            {PAINT_PRESETS.map((p) => (
              <button
                key={p.hex}
                title={p.name}
                onClick={() => {
                  audioService.playUiClick();
                  updateCustomization(selectedCarId, { color: p.hex });
                }}
                className={`w-8 h-8 rounded-full border-2 transition transform hover:scale-110 ${
                  customization.color === p.hex ? 'border-white scale-110 ring-2 ring-orange-500' : 'border-white/20'
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>
        </div>

        {/* Rim Colors */}
        <div>
          <div className="text-xs font-display font-bold tracking-wider text-zinc-300 mb-2.5">
            ALLOY RIM FINISH
          </div>
          <div className="flex gap-2.5">
            {RIM_PRESETS.map((r) => (
              <button
                key={r.hex}
                onClick={() => {
                  audioService.playUiClick();
                  updateCustomization(selectedCarId, { rimColor: r.hex });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  customization.rimColor === r.hex
                    ? 'border-orange-500 bg-orange-500/20 text-white'
                    : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>

        {/* Aero & Underglow Toggles */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              audioService.playUiClick();
              updateCustomization(selectedCarId, { spoiler: !customization.spoiler });
            }}
            className={`p-3 rounded-xl border text-left transition ${
              customization.spoiler
                ? 'border-orange-500 bg-orange-500/15 text-white'
                : 'border-white/10 bg-zinc-900 text-zinc-400'
            }`}
          >
            <div className="text-xs font-display font-bold">GT CARBON WING</div>
            <div className="text-[11px] opacity-75">{customization.spoiler ? 'EQUIPPED' : 'REMOVED'}</div>
          </button>

          <button
            onClick={() => {
              audioService.playUiClick();
              updateCustomization(selectedCarId, { neonUnderglow: !customization.neonUnderglow });
            }}
            className={`p-3 rounded-xl border text-left transition ${
              customization.neonUnderglow
                ? 'border-orange-500 bg-orange-500/15 text-white'
                : 'border-white/10 bg-zinc-900 text-zinc-400'
            }`}
          >
            <div className="text-xs font-display font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-orange-400" /> UNDERGLOW
            </div>
            <div className="text-[11px] opacity-75">{customization.neonUnderglow ? 'ACTIVE' : 'OFF'}</div>
          </button>
        </div>

        {/* Performance Upgrades */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="text-xs font-display font-bold tracking-wider text-zinc-300">
            PERFORMANCE UPGRADES
          </div>
          {upgrades.map((u) => {
            const level = customization[u.key] || 1;
            const isMax = level >= 3;
            const cost = u.cost * level;
            const canAfford = playerStats.credits >= cost;

            return (
              <div
                key={u.key}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/90 border border-white/10"
              >
                <div>
                  <div className="text-xs font-display font-bold text-white flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-orange-400" /> {u.label}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-orange-300">
                      LVL {level}/3
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400">{u.desc}</div>
                </div>

                <button
                  disabled={isMax || !canAfford}
                  onClick={() => {
                    audioService.playUiClick();
                    upgradeCarPart(selectedCarId, u.key, cost);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-display text-xs font-bold transition ${
                    isMax
                      ? 'bg-emerald-500/20 text-emerald-400 cursor-default'
                      : canAfford
                      ? 'bg-orange-500 hover:bg-orange-400 text-zinc-950'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  {isMax ? 'MAXED' : `$${cost.toLocaleString()}`}
                </button>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => {
            audioService.playUiClick();
            audioService.startEngine();
            audioService.startMusic();
            startGame(gameMode);
          }}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-zinc-950 font-display font-bold tracking-wider flex items-center justify-center gap-2 transition hover:brightness-110"
        >
          <Play className="w-4 h-4 fill-zinc-950" /> TEST DRIVE NOW
        </button>
      </div>

      <div />
    </div>
  );
}
