import React from 'react';
import { Car, Gamepad2, Play, RotateCcw, Settings, Trophy, Wrench } from 'lucide-react';
import { GAME_MODES, useGameStore } from '../store/useGameStore';
import { getCarSpec } from '../game/vehicles/carSpecs';
import { audioService } from '../services/audioService';

export function MainMenu() {
  const gameMode = useGameStore((s) => s.gameMode);
  const selectedCarId = useGameStore((s) => s.selectedCarId);
  const playerStats = useGameStore((s) => s.playerStats);
  const hasActiveSession = useGameStore((s) => s.hasActiveSession);

  const setGameMode = useGameStore((s) => s.setGameMode);
  const startGame = useGameStore((s) => s.startGame);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const quitToMenu = useGameStore((s) => s.quitToMenu);
  const setScreen = useGameStore((s) => s.setScreen);

  const activeCar = getCarSpec(selectedCarId);

  const handlePlay = () => {
    audioService.playUiClick();
    audioService.startEngine();
    audioService.startMusic();
    startGame(gameMode);
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none bg-gradient-to-r from-zinc-950/90 via-zinc-950/45 to-transparent">
      {/* Top Header */}
      <div className="flex items-start justify-between pointer-events-auto">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[11px] font-bold tracking-widest mb-2">
            APEX MOTORSPORT EDITION
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-bold italic tracking-tight text-white leading-none">
            STREET <span className="text-orange-500">RUSH</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 text-right">
            <div className="text-[10px] tracking-widest text-zinc-400">CREDITS</div>
            <div className="font-display text-xl font-bold text-orange-400">
              ${playerStats.credits.toLocaleString()}
            </div>
          </div>
          <div className="hidden sm:block bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 text-right">
            <div className="text-[10px] tracking-widest text-zinc-400 flex items-center justify-end gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> BEST ({gameMode.toUpperCase()})
            </div>
            <div className="font-display text-xl font-bold text-white">
              {(playerStats.highScores[gameMode] || 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Left Navigation + Mode Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 my-auto">
        <div className="w-full max-w-md space-y-3 pointer-events-auto">
          {/* Primary Play / Resume */}
          <button
            onClick={handlePlay}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-zinc-950 font-display font-bold text-xl tracking-wider flex items-center justify-between shadow-xl animate-pulse-glow transition transform hover:-translate-y-0.5"
          >
            <span className="flex items-center gap-3">
              <Play className="w-6 h-6 fill-zinc-950" /> PLAY GAME
            </span>
            <span className="text-xs bg-zinc-950/20 px-2.5 py-1 rounded-lg">
              {GAME_MODES.find((m) => m.id === gameMode)?.name}
            </span>
          </button>

          {hasActiveSession && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  audioService.playUiClick();
                  audioService.startEngine();
                  resumeGame();
                }}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-display font-bold text-sm tracking-wider flex items-center justify-center gap-2 transition"
              >
                <Play className="w-4 h-4" /> RESUME
              </button>
              <button
                onClick={() => {
                  audioService.playUiClick();
                  quitToMenu();
                }}
                className="py-3 px-4 rounded-xl bg-zinc-900/80 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 text-zinc-300 hover:text-red-300 font-display font-bold text-sm tracking-wider flex items-center justify-center gap-2 transition"
              >
                <RotateCcw className="w-4 h-4" /> END SESSION
              </button>
            </div>
          )}

          {/* Secondary Menu Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                audioService.playUiClick();
                setScreen('carSelect');
              }}
              className="py-3.5 px-4 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 backdrop-blur-md border border-white/10 hover:border-orange-500/50 text-white font-display font-semibold text-sm tracking-wide flex items-center gap-2.5 transition"
            >
              <Car className="w-4 h-4 text-orange-400" /> CAR SELECTION
            </button>
            <button
              onClick={() => {
                audioService.playUiClick();
                setScreen('garage');
              }}
              className="py-3.5 px-4 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 backdrop-blur-md border border-white/10 hover:border-orange-500/50 text-white font-display font-semibold text-sm tracking-wide flex items-center gap-2.5 transition"
            >
              <Wrench className="w-4 h-4 text-orange-400" /> GARAGE
            </button>
            <button
              onClick={() => {
                audioService.playUiClick();
                setScreen('settings');
              }}
              className="py-3.5 px-4 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 backdrop-blur-md border border-white/10 hover:border-orange-500/50 text-white font-display font-semibold text-sm tracking-wide flex items-center gap-2.5 transition"
            >
              <Settings className="w-4 h-4 text-orange-400" /> SETTINGS
            </button>
            <button
              onClick={() => {
                audioService.playUiClick();
                setScreen('controls');
              }}
              className="py-3.5 px-4 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 backdrop-blur-md border border-white/10 hover:border-orange-500/50 text-white font-display font-semibold text-sm tracking-wide flex items-center gap-2.5 transition"
            >
              <Gamepad2 className="w-4 h-4 text-orange-400" /> CONTROLS
            </button>
          </div>

          {/* Game Mode Selector */}
          <div className="pt-2">
            <div className="text-[11px] font-bold tracking-widest text-zinc-400 mb-2">
              SELECT GAME MODE
            </div>
            <div className="grid grid-cols-2 gap-2">
              {GAME_MODES.map((m) => {
                const active = gameMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      audioService.playUiClick();
                      setGameMode(m.id);
                    }}
                    className={`p-3 rounded-xl text-left border transition ${
                      active
                        ? 'bg-orange-500/20 border-orange-500 text-white'
                        : 'bg-zinc-900/75 border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-display font-bold text-xs tracking-wide">{m.name}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-orange-300 font-bold">
                        {m.badge}
                      </span>
                    </div>
                    <div className="text-[11px] opacity-80 truncate">{m.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Right Active Car Badge */}
        <div className="hidden lg:block pointer-events-auto bg-zinc-950/75 backdrop-blur-md border border-white/10 rounded-2xl p-4 w-72">
          <div className="text-[10px] tracking-widest text-orange-400 font-bold">ACTIVE VEHICLE</div>
          <div className="font-display text-2xl font-bold text-white">{activeCar.name}</div>
          <div className="text-xs text-zinc-400 mb-3">
            {activeCar.brand} • {activeCar.category}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white/5 rounded-lg p-2">
              <div className="text-zinc-400 text-[10px]">TOP SPEED</div>
              <div className="font-display font-bold text-white">{activeCar.stats.topSpeed} KM/H</div>
            </div>
            <div className="bg-white/5 rounded-lg p-2">
              <div className="text-zinc-400 text-[10px]">WEIGHT</div>
              <div className="font-display font-bold text-white">{activeCar.stats.weight} KG</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Hint */}
      <div className="text-xs text-zinc-500 flex items-center justify-between">
        <span>WASD / Arrows to Drive • Shift for Nitro • Space to Drift • C for Camera</span>
        <span className="hidden sm:inline">Three.js + Rapier Physics Engine</span>
      </div>
    </div>
  );
}
