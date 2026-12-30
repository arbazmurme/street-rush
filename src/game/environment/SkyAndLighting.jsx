import React from 'react';
import { Environment, Sky } from '@react-three/drei';
import { useGameStore } from '../../store/useGameStore';

export function SkyAndLighting() {
  const shadows = useGameStore((s) => s.settings.shadows);
  const quality = useGameStore((s) => s.settings.graphicsQuality);

  return (
    <>
      <color attach="background" args={['#090d16']} />
      <fog attach="fog" args={['#0c1220', 65, quality === 'low' ? 180 : 280]} />

      <Sky
        distance={450000}
        sunPosition={[100, -1.5, -120]}
        inclination={0.49}
        azimuth={0.25}
        mieCoefficient={0.005}
        mieDirectionalG={0.82}
        rayleigh={0.55}
        turbidity={8}
      />

      {/* HDR-like procedural environment map for realistic car clearcoat reflections */}
      <Environment preset="night" environmentIntensity={0.85} />

      <ambientLight intensity={0.45} color="#cbd5e1" />
      <hemisphereLight args={['#38bdf8', '#18181b', 0.5]} />

      <directionalLight
        position={[35, 55, -25]}
        intensity={2.1}
        color="#ffedd5"
        castShadow={shadows}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={180}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
      />
    </>
  );
}
