import React from 'react';
import { inputState } from '../store/telemetry';
import { useGameStore } from '../store/useGameStore';

export function MobileControls() {
  const showMobileControls = useGameStore((s) => s.settings.showMobileControls);
  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  if (!showMobileControls && !isTouchDevice) return null;

  const bindTouch = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      inputState[key] = true;
    },
    onPointerUp: (e) => {
      e.preventDefault();
      inputState[key] = false;
    },
    onPointerLeave: () => {
      inputState[key] = false;
    },
    onPointerCancel: () => {
      inputState[key] = false;
    },
  });

  return (
    <div className="fixed inset-x-0 bottom-4 z-30 flex items-end justify-between px-5 pointer-events-none">
      {/* Left: Steering */}
      <div className="flex gap-3 pointer-events-auto">
        <button
          {...bindTouch('left')}
          className="w-16 h-16 rounded-2xl bg-zinc-900/80 border border-white/20 text-white font-display text-2xl font-bold active:bg-orange-500 active:border-orange-400 backdrop-blur-md"
        >
          ◀
        </button>
        <button
          {...bindTouch('right')}
          className="w-16 h-16 rounded-2xl bg-zinc-900/80 border border-white/20 text-white font-display text-2xl font-bold active:bg-orange-500 active:border-orange-400 backdrop-blur-md"
        >
          ▶
        </button>
      </div>

      {/* Right: Nitro, Brake, Gas */}
      <div className="flex items-end gap-3 pointer-events-auto">
        <button
          {...bindTouch('nitro')}
          className="w-14 h-14 rounded-full bg-sky-500/25 border border-sky-400/60 text-sky-300 font-display text-xs font-bold active:bg-sky-500 active:text-white backdrop-blur-md"
        >
          NITRO
        </button>
        <button
          {...bindTouch('handbrake')}
          className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-300 font-display text-xs font-bold active:bg-amber-500 active:text-white backdrop-blur-md"
        >
          DRIFT
        </button>
        <button
          {...bindTouch('backward')}
          className="w-16 h-16 rounded-2xl bg-red-500/25 border border-red-400/50 text-red-200 font-display text-xs font-bold active:bg-red-500 backdrop-blur-md"
        >
          BRAKE
        </button>
        <button
          {...bindTouch('forward')}
          className="w-16 h-24 rounded-2xl bg-orange-500/30 border border-orange-400/70 text-white font-display text-sm font-bold active:bg-orange-500 backdrop-blur-md"
        >
          GAS
        </button>
      </div>
    </div>
  );
}
