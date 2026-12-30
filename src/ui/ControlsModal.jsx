import React from 'react';
import { ArrowLeft, Gamepad2 } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';

const BINDINGS = [
  { key: 'W / ↑', action: 'Accelerate' },
  { key: 'S / ↓', action: 'Brake / Reverse' },
  { key: 'A / ←', action: 'Steer Left' },
  { key: 'D / →', action: 'Steer Right' },
  { key: 'SPACE', action: 'Handbrake / Drift' },
  { key: 'SHIFT', action: 'Nitro Boost' },
  { key: 'C', action: 'Switch Camera (Chase / Hood / Cockpit)' },
  { key: 'R', action: 'Reset Vehicle to Road' },
  { key: 'ESC', action: 'Pause / Resume Game' },
];

export function ControlsModal() {
  const previousScreen = useGameStore((s) => s.previousScreen);
  const setScreen = useGameStore((s) => s.setScreen);
  const backTarget = previousScreen === 'paused' ? 'paused' : 'menu';

  return (
    <div className="fixed inset-0 z-30 bg-zinc-950/85 backdrop-blur-xl flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-zinc-900/95 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
            <Gamepad2 className="w-5 h-5 text-orange-500" /> DRIVING CONTROLS
          </h2>
          <button
            onClick={() => {
              audioService.playUiClick();
              setScreen(backTarget);
            }}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-display font-semibold text-white flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4 text-orange-400" /> BACK
          </button>
        </div>

        <div className="space-y-2.5">
          {BINDINGS.map((b) => (
            <div
              key={b.key}
              className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-zinc-950/70 border border-white/5"
            >
              <span className="text-sm text-zinc-200">{b.action}</span>
              <kbd className="px-3 py-1 rounded-lg bg-zinc-800 border border-white/15 font-display text-xs font-bold text-orange-400">
                {b.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-5 p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-xs text-orange-200">
          Mobile & tablet devices automatically display on-screen touch pedals and steering buttons. You can also toggle them in Settings.
        </div>
      </div>
    </div>
  );
}
