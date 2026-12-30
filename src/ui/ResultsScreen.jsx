import React, { useEffect } from 'react';
import { Home, RotateCcw, Trophy } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';
import { savePlayerProfile } from '../services/apiClient';

export function ResultsScreen() {
  const result = useGameStore((s) => s.lastRunResult);
  const playerStats = useGameStore((s) => s.playerStats);
  const restartGame = useGameStore((s) => s.restartGame);
  const quitToMenu = useGameStore((s) => s.quitToMenu);

  useEffect(() => {
    savePlayerProfile(playerStats);
  }, [playerStats]);

  if (!result) return null;

  const isVictory = result.victory;

  return (
    <div className="fixed inset-0 z-30 bg-zinc-950/85 backdrop-blur-xl flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-zinc-900/95 border border-white/15 rounded-3xl p-6 md:p-8 shadow-2xl text-center">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-display font-bold tracking-widest mb-2 ${
            isVictory ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}
        >
          {isVictory ? 'RACE COMPLETE' : 'GAME OVER'}
        </div>

        <h2 className="font-display text-3xl font-bold text-white mb-1">{result.reason}</h2>

        {result.isNewBest && (
          <div className="inline-flex items-center gap-1 text-xs text-amber-400 font-bold mb-4">
            <Trophy className="w-3.5 h-3.5" /> NEW PERSONAL RECORD!
          </div>
        )}

        <div className="my-5 p-4 rounded-2xl bg-zinc-950/80 border border-white/10">
          <div className="text-[11px] text-zinc-400 tracking-widest">FINAL SCORE</div>
          <div className="font-display text-5xl font-bold text-orange-400">
            {result.score.toLocaleString()}
          </div>
          <div className="text-xs text-emerald-400 font-semibold mt-1">
            +${result.earnedCredits.toLocaleString()} CREDITS EARNED
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6 text-left">
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/5">
            <div className="text-[10px] text-zinc-400">DISTANCE</div>
            <div className="font-display text-lg font-bold text-white">
              {(result.distanceMeters / 1000).toFixed(2)} KM
            </div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/5">
            <div className="text-[10px] text-zinc-400">TIME ELAPSED</div>
            <div className="font-display text-lg font-bold text-white">
              {result.elapsedTime.toFixed(1)}s
            </div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/5">
            <div className="text-[10px] text-zinc-400">NEAR MISSES</div>
            <div className="font-display text-lg font-bold text-sky-400">{result.nearMissCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-white/5">
            <div className="text-[10px] text-zinc-400">COLLISIONS</div>
            <div className="font-display text-lg font-bold text-rose-400">{result.collisionCount}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              audioService.playUiClick();
              audioService.startEngine();
              restartGame();
            }}
            className="py-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 font-display font-bold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" /> RACE AGAIN
          </button>
          <button
            onClick={() => {
              audioService.playUiClick();
              quitToMenu();
            }}
            className="py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-display font-bold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Home className="w-4 h-4" /> MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
