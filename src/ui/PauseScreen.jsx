import React from 'react';
import { Gamepad2, Home, Play, RotateCcw, Settings } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';

export function PauseScreen() {
  const resumeGame = useGameStore((s) => s.resumeGame);
  const restartGame = useGameStore((s) => s.restartGame);
  const setScreen = useGameStore((s) => s.setScreen);
  const quitToMenu = useGameStore((s) => s.quitToMenu);

  return (
    <div className="fixed inset-0 z-30 bg-zinc-950/80 backdrop-blur-lg flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-zinc-900/95 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl text-center">
        <div className="text-xs tracking-[0.3em] text-orange-400 font-bold mb-1">RACE PAUSED</div>
        <h2 className="font-display text-3xl font-bold text-white mb-6">STREET RUSH</h2>

        <div className="space-y-2.5">
          <button
            onClick={() => {
              audioService.playUiClick();
              resumeGame();
            }}
            className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-display font-bold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Play className="w-4 h-4 fill-zinc-950" /> RESUME RACE
          </button>

          <button
            onClick={() => {
              audioService.playUiClick();
              restartGame();
            }}
            className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-display font-semibold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4 text-orange-400" /> RESTART
          </button>

          <button
            onClick={() => {
              audioService.playUiClick();
              setScreen('settings');
            }}
            className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-display font-semibold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Settings className="w-4 h-4 text-orange-400" /> SETTINGS
          </button>

          <button
            onClick={() => {
              audioService.playUiClick();
              setScreen('controls');
            }}
            className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-display font-semibold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Gamepad2 className="w-4 h-4 text-orange-400" /> CONTROLS
          </button>

          <button
            onClick={() => {
              audioService.playUiClick();
              audioService.stopEngine();
              quitToMenu();
            }}
            className="w-full py-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 font-display font-semibold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Home className="w-4 h-4" /> EXIT TO MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
