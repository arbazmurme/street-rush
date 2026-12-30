import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import { CarRenderer } from '../vehicles/GltfCarModel';
import { useGameStore } from '../../store/useGameStore';

export function MainMenuScene() {
  const { camera } = useThree();
  const selectedCarId = useGameStore((s) => s.selectedCarId);
  const customization = useGameStore((s) => s.customizations[s.selectedCarId]);
  const screen = useGameStore((s) => s.screen);

  const turntableRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (turntableRef.current) {
      turntableRef.current.rotation.y += delta * 0.35;
    }

    // Subtle cinematic camera drift based on menu vs garage
    if (screen === 'garage' || screen === 'carSelect') {
      camera.position.lerp({ x: 4.5, y: 1.95, z: 4.6 }, 0.05);
      camera.lookAt(-0.4, 0.55, 0);
    } else {
      camera.position.set(
        Math.sin(t * 0.2) * 0.5 + 4.8,
        1.9 + Math.sin(t * 0.3) * 0.08,
        5.0
      );
      camera.lookAt(-0.9, 0.5, 0);
    }
  });

  return (
    <>
      <color attach="background" args={['#09090b']} />
      <fog attach="fog" args={['#09090b', 10, 28]} />
      <Environment preset="city" environmentIntensity={1.1} />

      <ambientLight intensity={0.35} />
      <spotLight
        position={[6, 8, 6]}
        angle={0.45}
        penumbra={0.6}
        intensity={45}
        color="#fff7ed"
        castShadow
      />
      <spotLight
        position={[-6, 4, -5]}
        angle={0.5}
        penumbra={0.8}
        intensity={30}
        color="#f97316"
      />

      {/* Showroom Turntable */}
      <group ref={turntableRef} position={[0, 0, 0]}>
        <CarRenderer
          carId={selectedCarId}
          customization={customization}
          isPlayer={false}
          animateWheels
        />
        {/* Glowing Turntable Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[2.85, 3.0, 64]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Reflective Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#111114" roughness={0.22} metalness={0.75} />
      </mesh>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.75} scale={12} blur={2} far={4} />
    </>
  );
}
