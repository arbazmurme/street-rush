import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { telemetry } from '../../store/telemetry';
import { useGameStore } from '../../store/useGameStore';

const LANES = [-6.6, -2.2, 2.2, 6.6];
const TRAFFIC_COLORS = ['#e4e4e7', '#3b82f6', '#ef4444', '#10b981', '#a855f7', '#f59e0b', '#64748b'];

// Shared geometries & materials across all pooled traffic vehicles to minimize draw-call & GPU overhead
const SHARED_GEOS = {
  carBody: new THREE.BoxGeometry(1.85, 0.72, 4.3),
  truckBody: new THREE.BoxGeometry(2.15, 1.15, 6.4),
  cabin: new THREE.BoxGeometry(1.52, 0.55, 2.06),
  light: new THREE.BoxGeometry(0.32, 0.12, 0.05),
  wheel: new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12),
};

const SHARED_MATS = {
  cabin: new THREE.MeshPhysicalMaterial({ color: '#18181b', roughness: 0.1, metalness: 0.2 }),
  headlight: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef9c3', emissiveIntensity: 3 }),
  taillight: new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.8 }),
  wheel: new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.85 }),
  bodies: TRAFFIC_COLORS.map(
    (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.5, roughness: 0.3, clearcoat: 0.7 })
  ),
};

function TrafficCarMesh({ colorIdx, isTruck }) {
  const length = isTruck ? 6.4 : 4.3;
  const height = isTruck ? 2.1 : 1.3;
  const width = isTruck ? 2.15 : 1.85;
  const bodyMat = SHARED_MATS.bodies[colorIdx % SHARED_MATS.bodies.length];

  return (
    <group>
      <mesh
        geometry={isTruck ? SHARED_GEOS.truckBody : SHARED_GEOS.carBody}
        material={bodyMat}
        position={[0, height * 0.42, 0]}
        castShadow
        receiveShadow
      />
      {!isTruck && (
        <mesh
          geometry={SHARED_GEOS.cabin}
          material={SHARED_MATS.cabin}
          position={[0, height * 0.82, 0.15]}
          castShadow
        />
      )}
      <mesh geometry={SHARED_GEOS.light} material={SHARED_MATS.headlight} position={[-width * 0.34, 0.45, -length / 2 - 0.02]} />
      <mesh geometry={SHARED_GEOS.light} material={SHARED_MATS.headlight} position={[width * 0.34, 0.45, -length / 2 - 0.02]} />
      <mesh geometry={SHARED_GEOS.light} material={SHARED_MATS.taillight} position={[-width * 0.34, 0.48, length / 2 + 0.02]} />
      <mesh geometry={SHARED_GEOS.light} material={SHARED_MATS.taillight} position={[width * 0.34, 0.48, length / 2 + 0.02]} />
      {[
        [-width * 0.48, 0.32, -length * 0.32],
        [width * 0.48, 0.32, -length * 0.32],
        [-width * 0.48, 0.32, length * 0.32],
        [width * 0.48, 0.32, length * 0.32],
      ].map((pos, idx) => (
        <mesh
          key={idx}
          geometry={SHARED_GEOS.wheel}
          material={SHARED_MATS.wheel}
          position={pos}
          rotation={[0, 0, Math.PI / 2]}
        />
      ))}
    </group>
  );
}

export function TrafficSystem() {
  const gameMode = useGameStore((s) => s.gameMode);
  const screen = useGameStore((s) => s.screen);
  const runId = useGameStore((s) => s.runId);

  const count = gameMode === 'trafficChallenge' ? 14 : 9;

  const trafficPool = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const laneIdx = i % LANES.length;
      const isOncoming = gameMode === 'trafficChallenge' && laneIdx === 0;
      return {
        id: i,
        laneIdx,
        x: LANES[laneIdx],
        z: -35 - i * 24 - Math.random() * 10,
        speed: isOncoming ? -(12 + (i % 3) * 2.5) : 11 + (i % 4) * 3.0,
        colorIdx: i % TRAFFIC_COLORS.length,
        isTruck: i % 5 === 0,
        nearMissed: false,
      };
    });
  }, [count, runId, gameMode]);

  const rbRefs = useRef([]);

  useFrame((_, rawDelta) => {
    if (screen !== 'playing') return;
    const delta = Math.min(rawDelta, 0.05);
    const playerZ = telemetry.position.z;
    const playerX = telemetry.position.x;

    const minimapList = [];

    for (let i = 0; i < trafficPool.length; i++) {
      const car = trafficPool[i];
      const rb = rbRefs.current[i];
      if (!rb) continue;

      car.z -= car.speed * delta;

      if (car.z > playerZ + 35 || car.z < playerZ - 320) {
        car.laneIdx = Math.floor(Math.random() * LANES.length);
        car.x = LANES[car.laneIdx];
        car.z = playerZ - 140 - Math.random() * 140;
        const isOncoming = gameMode === 'trafficChallenge' && car.laneIdx === 0;
        car.speed = isOncoming ? -(12 + (i % 3) * 2.5) : 11 + (i % 4) * 3.0;
        car.nearMissed = false;
      }

      if (!car.nearMissed && telemetry.speedKmh > 95) {
        const dz = Math.abs(car.z - playerZ);
        const dx = Math.abs(car.x - playerX);
        if (dz < 3.5 && dx < 3.2 && dx > 1.7) {
          car.nearMissed = true;
          telemetry.nearMissCount += 1;
          telemetry.score += 500;
        }
      }

      rb.setNextKinematicTranslation({ x: car.x, y: 0.05, z: car.z });
      minimapList.push({ x: car.x, z: car.z });
    }

    telemetry.trafficPositions = minimapList;
  });

  return (
    <group>
      {trafficPool.map((car, idx) => (
        <RigidBody
          key={`${runId}-${car.id}`}
          ref={(el) => (rbRefs.current[idx] = el)}
          type="kinematicPosition"
          position={[car.x, 0.05, car.z]}
          colliders={false}
          name="traffic-car"
        >
          <CuboidCollider
            args={[car.isTruck ? 1.05 : 0.9, car.isTruck ? 1.0 : 0.65, car.isTruck ? 3.1 : 2.1]}
            position={[0, car.isTruck ? 1.0 : 0.7, 0]}
          />
          <TrafficCarMesh colorIdx={car.colorIdx} isTruck={car.isTruck} />
        </RigidBody>
      ))}
    </group>
  );
}
