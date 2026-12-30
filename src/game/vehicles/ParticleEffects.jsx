import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { telemetry } from '../../store/telemetry';
import { useGameStore } from '../../store/useGameStore';

const SMOKE_COUNT = 70;
const NITRO_COUNT = 50;

/**
 * Instanced particle pool for tire drift smoke and nitro exhaust bursts.
 * Zero allocations per frame.
 */
export function ParticleEffects() {
  const particlesEnabled = useGameStore((s) => s.settings.particles);

  const smokeMeshRef = useRef();
  const nitroMeshRef = useRef();

  const smokePool = useMemo(
    () =>
      Array.from({ length: SMOKE_COUNT }, () => ({
        active: false,
        life: 0,
        maxLife: 0.7,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        scale: 0.2,
      })),
    []
  );

  const nitroPool = useMemo(
    () =>
      Array.from({ length: NITRO_COUNT }, () => ({
        active: false,
        life: 0,
        maxLife: 0.3,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
      })),
    []
  );

  const smokeCursor = useRef(0);
  const nitroCursor = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!particlesEnabled) {
      if (smokeMeshRef.current) smokeMeshRef.current.visible = false;
      if (nitroMeshRef.current) nitroMeshRef.current.visible = false;
      return;
    }

    if (smokeMeshRef.current) smokeMeshRef.current.visible = true;
    if (nitroMeshRef.current) nitroMeshRef.current.visible = true;

    const { position, rotationY, isDrifting, speedKmh, isNitroActive } = telemetry;
    const sinY = Math.sin(rotationY);
    const cosY = Math.cos(rotationY);

    // Spawn tire smoke behind rear wheels when drifting
    if (isDrifting && speedKmh > 20) {
      for (const side of [-0.85, 0.85]) {
        const p = smokePool[smokeCursor.current % SMOKE_COUNT];
        smokeCursor.current++;
        p.active = true;
        p.life = 0;
        p.maxLife = 0.55 + Math.random() * 0.35;
        p.scale = 0.35;
        // Rear axle offset (+1.35 in local Z)
        const localX = side;
        const localZ = 1.35;
        p.pos.set(
          position.x + localX * cosY + localZ * sinY,
          0.25,
          position.z - localX * sinY + localZ * cosY
        );
        p.vel.set((Math.random() - 0.5) * 1.5, 0.9 + Math.random() * 0.8, (Math.random() - 0.5) * 1.5);
      }
    }

    // Spawn nitro sparks/plasma behind exhaust
    if (isNitroActive) {
      for (const side of [-0.45, 0.45]) {
        const p = nitroPool[nitroCursor.current % NITRO_COUNT];
        nitroCursor.current++;
        p.active = true;
        p.life = 0;
        p.maxLife = 0.22 + Math.random() * 0.12;
        const localX = side;
        const localZ = 2.3;
        p.pos.set(
          position.x + localX * cosY + localZ * sinY,
          0.35,
          position.z - localX * sinY + localZ * cosY
        );
        p.vel.set(
          sinY * 8 + (Math.random() - 0.5) * 2,
          (Math.random() - 0.3) * 1.2,
          cosY * 8 + (Math.random() - 0.5) * 2
        );
      }
    }

    // Update smoke instances
    if (smokeMeshRef.current) {
      for (let i = 0; i < SMOKE_COUNT; i++) {
        const p = smokePool[i];
        if (!p.active) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          smokeMeshRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        p.life += delta;
        if (p.life >= p.maxLife) {
          p.active = false;
          dummy.scale.set(0, 0, 0);
        } else {
          p.pos.addScaledVector(p.vel, delta);
          const progress = p.life / p.maxLife;
          const s = (0.35 + progress * 1.35) * (1 - progress * 0.5);
          dummy.position.copy(p.pos);
          dummy.scale.set(s, s, s);
        }
        dummy.updateMatrix();
        smokeMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      smokeMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update nitro instances
    if (nitroMeshRef.current) {
      for (let i = 0; i < NITRO_COUNT; i++) {
        const p = nitroPool[i];
        if (!p.active) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          nitroMeshRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        p.life += delta;
        if (p.life >= p.maxLife) {
          p.active = false;
          dummy.scale.set(0, 0, 0);
        } else {
          p.pos.addScaledVector(p.vel, delta);
          const s = (1 - p.life / p.maxLife) * 0.25;
          dummy.position.copy(p.pos);
          dummy.scale.set(s, s, s * 2.2);
        }
        dummy.updateMatrix();
        nitroMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      nitroMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={smokeMeshRef} args={[null, null, SMOKE_COUNT]} frustumCulled={false}>
        <dodecahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#d4d4d8" transparent opacity={0.38} roughness={1} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={nitroMeshRef} args={[null, null, NITRO_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.45, 6, 6]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
