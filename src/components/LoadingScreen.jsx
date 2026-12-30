import React, { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';

export function LoadingScreen() {
  const progress = useGameStore((s) => s.loadingProgress);
  const message = useGameStore((s) => s.loadingMessage);
  const setLoading = useGameStore((s) => s.setLoading);
  const finishLoading = useGameStore((s) => s.finishLoading);

  useEffect(() => {
    const steps = [
      { p: 25, msg: 'Compiling PBR Shaders & Reflections...' },
      { p: 55, msg: 'Initializing Rapier 3D Physics World...' },
      { p: 82, msg: 'Synthesizing Audio Engine & Highway...' },
      { p: 100, msg: 'Ready to Race' },
    ];
    let idx = 0;
    const timer = setInterval(() => {
      if (idx < steps.length) {
        setLoading(steps[idx].p, steps[idx].msg);
        idx++;
      } else {
        clearInterval(timer);
        setTimeout(() => finishLoading(), 250);
      }
    }, 240);

    return () => clearInterval(timer);
  }, [setLoading, finishLoading]);

  return (
    <div className="fixed inset-0 z-50 bg-[#09090b] flex flex-col items-center justify-center p-6">
      <div className="text-center mb-10">
        <div className="text-xs tracking-[0.4em] text-orange-500 font-semibold mb-2">
          NEXT-GEN 3D RACING
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-bold italic tracking-tight text-white">
          STREET <span className="text-orange-500">RUSH</span>
        </h1>
      </div>

      <div className="w-full max-w-md">
        <div className="flex justify-between text-xs text-zinc-400 mb-2 font-medium">
          <span>{message}</span>
          <span className="font-display text-orange-400 font-bold">{progress}%</span>
        </div>
        <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-orange-600 to-amber-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
