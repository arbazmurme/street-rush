import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGameStore } from '../../store/useGameStore';
import { MainMenuScene } from './MainMenuScene';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { SkyAndLighting } from '../environment/SkyAndLighting';
import { RoadSystem } from '../environment/RoadSystem';
import { TrafficSystem } from '../environment/TrafficSystem';
import { VehicleController } from '../physics/VehicleController';
import { ParticleEffects } from '../vehicles/ParticleEffects';
import { CameraRig } from '../camera/CameraRig';
import { GameLoopManager } from '../systems/GameLoopManager';

export function GameCanvas() {
  const screen = useGameStore((s) => s.screen);
  const quality = useGameStore((s) => s.settings.graphicsQuality);
  const shadows = useGameStore((s) => s.settings.shadows);

  const isInRace =
    screen === 'playing' || screen === 'paused' || screen === 'results' || screen === 'gameover';

  const dpr = quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : [0.75, 1];

  return (
    <div className="fixed inset-0 w-full h-full">
      <Canvas
        shadows={shadows}
        dpr={dpr}
        camera={{ fov: 60, near: 0.1, far: 500, position: [0, 3, 7] }}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          {!isInRace ? (
            <MainMenuScene />
          ) : (
            <>
              <SkyAndLighting />
              <PhysicsWorld paused={screen !== 'playing'}>
                <RoadSystem />
                <TrafficSystem />
                <VehicleController />
              </PhysicsWorld>
              <ParticleEffects />
              <CameraRig />
              <GameLoopManager />
            </>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
