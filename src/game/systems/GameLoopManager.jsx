import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { telemetry } from '../../store/telemetry';
import { useGameStore } from '../../store/useGameStore';
import { audioService } from '../../services/audioService';

const CHECKPOINT_SPACING = 220;

export function GameLoopManager() {
  const gameMode = useGameStore((s) => s.gameMode);
  const screen = useGameStore((s) => s.screen);
  const completeRun = useGameStore((s) => s.completeRun);

  const gateRef = useRef();
  const pillarMatRef = useRef();
  const curtainMatRef = useRef();
  const endedRef = useRef(false);

  useFrame((_, rawDelta) => {
    if (screen !== 'playing') {
      endedRef.current = false;
      return;
    }
    if (endedRef.current) return;

    const delta = Math.min(rawDelta, 0.05);
    telemetry.elapsedTime += delta;

    // Continuous score accumulation from speed + drifting
    if (telemetry.speedKmh > 30) {
      const speedPts = (telemetry.speedKmh / 100) * 45 * delta;
      const driftPts = telemetry.isDrifting ? 160 * delta : 0;
      telemetry.score += speedPts + driftPts;
    }

    // Mode-specific rules
    if (gameMode === 'timeTrial') {
      telemetry.timeRemaining = Math.max(0, telemetry.timeRemaining - delta);
      if (telemetry.timeRemaining <= 0) {
        endedRef.current = true;
        audioService.stopEngine();
        completeRun({
          victory: true,
          mode: 'timeTrial',
          reason: 'TIME EXPIRED — SPRINT COMPLETE',
          score: Math.round(telemetry.score + telemetry.distanceMeters * 0.5),
          distanceMeters: Math.round(telemetry.distanceMeters),
          elapsedTime: telemetry.elapsedTime,
          nearMissCount: telemetry.nearMissCount,
          collisionCount: telemetry.collisionCount,
        });
      }
    } else if (gameMode === 'trafficChallenge') {
      if (telemetry.collisionCount >= 3) {
        endedRef.current = true;
        audioService.stopEngine();
        completeRun({
          victory: false,
          mode: 'trafficChallenge',
          reason: 'VEHICLE TOTALED (3 COLLISIONS)',
          score: Math.round(telemetry.score),
          distanceMeters: Math.round(telemetry.distanceMeters),
          elapsedTime: telemetry.elapsedTime,
          nearMissCount: telemetry.nearMissCount,
          collisionCount: telemetry.collisionCount,
        });
      }
    } else if (gameMode === 'checkpoint') {
      telemetry.timeRemaining = Math.max(0, telemetry.timeRemaining - delta);

      // Update checkpoint gate visual position and finish-line color
      if (gateRef.current) {
        gateRef.current.position.z = telemetry.nextCheckpointZ;
      }
      const isFinalGate = telemetry.currentCheckpoint === telemetry.totalCheckpoints - 1;
      const targetHex = isFinalGate ? '#10b981' : '#f97316';
      if (pillarMatRef.current) {
        pillarMatRef.current.color.set(targetHex);
        pillarMatRef.current.emissive.set(targetHex);
      }
      if (curtainMatRef.current) {
        curtainMatRef.current.color.set(targetHex);
      }

      // Check if player crossed the current checkpoint gate
      if (telemetry.position.z <= telemetry.nextCheckpointZ) {
        telemetry.currentCheckpoint += 1;
        telemetry.score += 1200;
        telemetry.timeRemaining += 14; // Bonus time per checkpoint
        audioService.playCheckpoint();

        if (telemetry.currentCheckpoint >= telemetry.totalCheckpoints) {
          endedRef.current = true;
          audioService.stopEngine();
          completeRun({
            victory: true,
            mode: 'checkpoint',
            reason: 'ALL 10 CHECKPOINTS CLEARED!',
            score: Math.round(telemetry.score + telemetry.timeRemaining * 150),
            distanceMeters: Math.round(telemetry.distanceMeters),
            elapsedTime: telemetry.elapsedTime,
            nearMissCount: telemetry.nearMissCount,
            collisionCount: telemetry.collisionCount,
          });
        } else {
          telemetry.nextCheckpointZ -= CHECKPOINT_SPACING;
        }
      } else if (telemetry.timeRemaining <= 0) {
        endedRef.current = true;
        audioService.stopEngine();
        completeRun({
          victory: false,
          mode: 'checkpoint',
          reason: 'CHECKPOINT TIMER EXPIRED',
          score: Math.round(telemetry.score),
          distanceMeters: Math.round(telemetry.distanceMeters),
          elapsedTime: telemetry.elapsedTime,
          nearMissCount: telemetry.nearMissCount,
          collisionCount: telemetry.collisionCount,
        });
      }
    }
  });

  if (gameMode !== 'checkpoint') return null;

  return (
    <group ref={gateRef} position={[0, 0, telemetry.nextCheckpointZ]}>
      {/* Left & Right Pillars */}
      <mesh position={[-9, 4, 0]}>
        <boxGeometry args={[0.6, 8, 0.6]} />
        <meshStandardMaterial ref={pillarMatRef} color="#f97316" emissive="#f97316" emissiveIntensity={3} />
      </mesh>
      <mesh position={[9, 4, 0]}>
        <boxGeometry args={[0.6, 8, 0.6]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={3} />
      </mesh>
      {/* Overhead Arch */}
      <mesh position={[0, 7.8, 0]}>
        <boxGeometry args={[18.6, 1.1, 0.8]} />
        <meshStandardMaterial color="#18181b" emissive="#f97316" emissiveIntensity={1.2} />
      </mesh>
      {/* Translucent Light Curtain */}
      <mesh position={[0, 3.8, 0]}>
        <planeGeometry args={[17.4, 7.2]} />
        <meshBasicMaterial ref={curtainMatRef} color="#f97316" transparent opacity={0.14} side={2} depthWrite={false} />
      </mesh>
    </group>
  );
}
