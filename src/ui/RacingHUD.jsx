import React, { useEffect, useRef } from 'react';
import { Camera, Pause, RotateCcw, Zap } from 'lucide-react';
import { telemetry } from '../store/telemetry';
import { GAME_MODES, useGameStore } from '../store/useGameStore';
import { Minimap } from './Minimap';
import { MobileControls } from './MobileControls';
import { audioService } from '../services/audioService';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function RacingHUD() {
  const gameMode = useGameStore((s) => s.gameMode);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const showMinimap = useGameStore((s) => s.settings.showMinimap);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const cycleCamera = useGameStore((s) => s.cycleCamera);
  const triggerVehicleReset = useGameStore((s) => s.triggerVehicleReset);

  const speedRef = useRef();
  const gearRef = useRef();
  const rpmBarRef = useRef();
  const rpmTextRef = useRef();
  const nitroBarRef = useRef();
  const nitroTextRef = useRef();
  const scoreRef = useRef();
  const distRef = useRef();
  const timerRef = useRef();
  const checkpointRef = useRef();
  const livesRef = useRef();
  const driftBadgeRef = useRef();
  const collisionFlashRef = useRef();
  const speedBlurRef = useRef();

  useEffect(() => {
    let animId;
    const updateHud = () => {
      if (speedRef.current) speedRef.current.textContent = String(telemetry.speedKmh);
      if (gearRef.current) {
        gearRef.current.textContent = telemetry.gear === -1 ? 'R' : String(telemetry.gear);
      }

      const rpmPct = Math.min(100, (telemetry.rpm / telemetry.maxRpm) * 100);
      if (rpmBarRef.current) {
        rpmBarRef.current.style.width = `${rpmPct}%`;
        rpmBarRef.current.style.backgroundColor = rpmPct > 84 ? '#ef4444' : '#f97316';
      }
      if (rpmTextRef.current) rpmTextRef.current.textContent = `${telemetry.rpm} RPM`;

      if (nitroBarRef.current) nitroBarRef.current.style.width = `${telemetry.nitro.toFixed(0)}%`;
      if (nitroTextRef.current) nitroTextRef.current.textContent = `${Math.round(telemetry.nitro)}%`;

      if (scoreRef.current) scoreRef.current.textContent = Math.round(telemetry.score).toLocaleString();
      if (distRef.current) {
        distRef.current.textContent =
          telemetry.distanceMeters >= 1000
            ? `${(telemetry.distanceMeters / 1000).toFixed(2)} KM`
            : `${Math.round(telemetry.distanceMeters)} M`;
      }

      if (timerRef.current) {
        const displaySec =
          gameMode === 'timeTrial' || gameMode === 'checkpoint'
            ? telemetry.timeRemaining
            : telemetry.elapsedTime;
        timerRef.current.textContent = formatTime(displaySec);
      }

      if (checkpointRef.current) {
        checkpointRef.current.textContent = `${telemetry.currentCheckpoint} / ${telemetry.totalCheckpoints}`;
      }

      if (livesRef.current) {
        const remaining = Math.max(0, 3 - telemetry.collisionCount);
        livesRef.current.textContent = `${remaining} / 3`;
      }

      if (driftBadgeRef.current) {
        driftBadgeRef.current.style.opacity = telemetry.isDrifting ? '1' : '0';
      }

      if (collisionFlashRef.current) {
        collisionFlashRef.current.style.opacity = String(Math.min(0.6, telemetry.collisionIntensity * 0.7));
      }

      if (speedBlurRef.current) {
        const blurAlpha =
          telemetry.isNitroActive
            ? 0.55
            : telemetry.speedKmh > 140
            ? Math.min(0.45, ((telemetry.speedKmh - 140) / 160) * 0.45)
            : 0;
        speedBlurRef.current.style.opacity = String(blurAlpha);
      }

      animId = requestAnimationFrame(updateHud);
    };

    animId = requestAnimationFrame(updateHud);
    return () => cancelAnimationFrame(animId);
  }, [gameMode]);

  const modeInfo = GAME_MODES.find((m) => m.id === gameMode);
  const camLabels = ['CHASE', 'HOOD', 'COCKPIT'];

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Collision Screen Vignette Flash */}
      <div
        ref={collisionFlashRef}
        className="fixed inset-0 bg-red-600/40 pointer-events-none transition-opacity duration-75"
        style={{ opacity: 0 }}
      />

      {/* High-Speed / Nitro Radial Tunnel Vignette */}
      <div
        ref={speedBlurRef}
        className="fixed inset-0 pointer-events-none transition-opacity duration-150"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle at center, transparent 52%, rgba(56,189,248,0.18) 85%, rgba(249,115,22,0.28) 100%)',
        }}
      />

      {/* Top Bar: Mode, Timer, Score, Quick Actions */}
      <div className="flex items-start justify-between gap-4">
        {/* Left: Mode & Minimap */}
        <div className="flex flex-col gap-3">
          <div className="bg-zinc-950/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 flex items-center gap-4">
            <div>
              <div className="text-[10px] tracking-widest text-orange-400 font-bold uppercase">
                {modeInfo?.name}
              </div>
              <div className="font-display text-xl font-bold text-white" ref={timerRef}>
                00:00
              </div>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <div className="text-[10px] tracking-widest text-zinc-400 uppercase">DISTANCE</div>
              <div className="font-display text-lg font-bold text-white" ref={distRef}>
                0 M
              </div>
            </div>
            {gameMode === 'checkpoint' && (
              <>
                <div className="h-8 w-px bg-white/10" />
                <div>
                  <div className="text-[10px] tracking-widest text-emerald-400 uppercase">GATES</div>
                  <div className="font-display text-lg font-bold text-white" ref={checkpointRef}>
                    0 / 10
                  </div>
                </div>
              </>
            )}
            {gameMode === 'trafficChallenge' && (
              <>
                <div className="h-8 w-px bg-white/10" />
                <div>
                  <div className="text-[10px] tracking-widest text-rose-400 uppercase">HULL</div>
                  <div className="font-display text-lg font-bold text-white" ref={livesRef}>
                    3 / 3
                  </div>
                </div>
              </>
            )}
          </div>

          {showMinimap && (
            <div className="hidden sm:block w-fit">
              <Minimap />
            </div>
          )}
        </div>

        {/* Center Drift Indicator */}
        <div
          ref={driftBadgeRef}
          className="bg-orange-500/90 text-zinc-950 font-display font-bold text-sm tracking-widest px-5 py-1.5 rounded-full shadow-lg transition-opacity duration-150"
          style={{ opacity: 0 }}
        >
          DRIFTING +BONUS
        </div>

        {/* Right: Score & Controls */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <div className="bg-zinc-950/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 text-right">
            <div className="text-[10px] tracking-widest text-zinc-400 uppercase">SCORE</div>
            <div className="font-display text-2xl font-bold text-orange-400" ref={scoreRef}>
              0
            </div>
          </div>

          <button
            onClick={() => {
              cycleCamera();
              audioService.playUiClick();
            }}
            title="Switch Camera (C)"
            className="bg-zinc-950/80 hover:bg-zinc-800 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2.5 flex items-center gap-1.5 text-xs font-display font-semibold text-zinc-200 transition"
          >
            <Camera className="w-4 h-4 text-orange-400" />
            <span className="hidden md:inline">{camLabels[cameraMode]}</span>
          </button>

          <button
            onClick={() => {
              triggerVehicleReset();
              audioService.playUiClick();
            }}
            title="Reset Vehicle (R)"
            className="bg-zinc-950/80 hover:bg-zinc-800 backdrop-blur-md border border-white/10 rounded-xl p-2.5 text-zinc-200 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              pauseGame();
              audioService.playUiClick();
            }}
            title="Pause (Esc)"
            className="bg-zinc-950/80 hover:bg-orange-500 hover:text-zinc-950 backdrop-blur-md border border-white/10 rounded-xl p-2.5 text-white transition"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Right: Automotive Tachometer & Speedometer */}
      <div className="flex items-end justify-end">
        <div className="bg-zinc-950/85 backdrop-blur-xl border border-white/15 rounded-2xl p-4 w-72 shadow-2xl">
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <span ref={speedRef} className="font-display text-5xl font-bold text-white tracking-tight">
                0
              </span>
              <span className="text-xs text-zinc-400 font-semibold ml-1.5">KM/H</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-zinc-400 tracking-widest">GEAR</span>
              <span ref={gearRef} className="font-display text-3xl font-bold text-orange-400 leading-none">
                1
              </span>
            </div>
          </div>

          {/* RPM Bar */}
          <div className="mb-3">
            <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
              <span>TACHOMETER</span>
              <span ref={rpmTextRef}>900 RPM</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                ref={rpmBarRef}
                className="h-full bg-orange-500 transition-[width] duration-75 rounded-full"
                style={{ width: '12%' }}
              />
            </div>
          </div>

          {/* Nitro Bar */}
          <div>
            <div className="flex justify-between items-center text-[10px] text-sky-400 mb-1 font-semibold">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3" /> NITRO BOOST (SHIFT)
              </span>
              <span ref={nitroTextRef}>100%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                ref={nitroBarRef}
                className="h-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-[width] duration-75 rounded-full"
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>
      </div>

      <MobileControls />
    </div>
  );
}
