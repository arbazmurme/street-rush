import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { telemetry } from '../../store/telemetry';
import { useGameStore } from '../../store/useGameStore';
import { getCarSpec } from '../vehicles/carSpecs';

/**
 * Multi-mode cinematic racing camera:
 * 0: Third-person Chase Camera (smooth follow + speed FOV + drift lag + collision shake)
 * 1: Hood Camera
 * 2: Cockpit Camera
 */
export function CameraRig() {
  const { camera } = useThree();
  const cameraMode = useGameStore((s) => s.cameraMode);
  const selectedCarId = useGameStore((s) => s.selectedCarId);
  const cameraShakeEnabled = useGameStore((s) => s.settings.cameraShake);
  const spec = getCarSpec(selectedCarId);

  const smoothPos = useRef(new THREE.Vector3(0, 3.2, 7.5));
  const smoothLookAt = useRef(new THREE.Vector3(0, 1.0, -10));
  const tempTargetPos = useRef(new THREE.Vector3());
  const tempLookTarget = useRef(new THREE.Vector3());

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const { position, rotationY, speedKmh, collisionIntensity, isNitroActive } = telemetry;

    const sinY = Math.sin(rotationY);
    const cosY = Math.cos(rotationY);

    if (cameraMode === 0) {
      // Third-person chase camera
      const dist = 6.2 + (isNitroActive ? 0.65 : 0);
      const height = 2.35;
      tempTargetPos.current.set(
        position.x + sinY * dist,
        position.y + height,
        position.z + cosY * dist
      );
      tempLookTarget.current.set(
        position.x - sinY * 8,
        position.y + 0.85,
        position.z - cosY * 8
      );

      smoothPos.current.lerp(tempTargetPos.current, 1 - Math.exp(-10 * delta));
      smoothLookAt.current.lerp(tempLookTarget.current, 1 - Math.exp(-14 * delta));
    } else if (cameraMode === 1) {
      // Hood camera (per-car calibrated)
      const [hoodY, hoodZ] = spec.dimensions.hoodOffset || [1.18, -0.75];
      tempTargetPos.current.set(
        position.x + sinY * hoodZ,
        position.y + hoodY,
        position.z + cosY * hoodZ
      );
      tempLookTarget.current.set(
        position.x - sinY * 22,
        position.y + hoodY - 0.18,
        position.z - cosY * 22
      );
      smoothPos.current.copy(tempTargetPos.current);
      smoothLookAt.current.copy(tempLookTarget.current);
    } else {
      // Cockpit camera (per-car calibrated)
      const [seatOffsetX, seatY, seatZ] = spec.dimensions.cockpitOffset || [-0.34, 1.02, 0.12];
      tempTargetPos.current.set(
        position.x + seatOffsetX * cosY + sinY * seatZ,
        position.y + seatY,
        position.z - seatOffsetX * sinY + cosY * seatZ
      );
      tempLookTarget.current.set(
        position.x - sinY * 25,
        position.y + seatY - 0.06,
        position.z - cosY * 25
      );
      smoothPos.current.copy(tempTargetPos.current);
      smoothLookAt.current.copy(tempLookTarget.current);
    }

    // Apply collision camera shake
    if (cameraShakeEnabled && collisionIntensity > 0.02) {
      const mag = collisionIntensity * 0.35;
      smoothPos.current.x += (Math.random() - 0.5) * mag;
      smoothPos.current.y += (Math.random() - 0.5) * mag;
    }

    camera.position.copy(smoothPos.current);
    camera.lookAt(smoothLookAt.current);

    // Dynamic speed-based FOV
    const baseFov = cameraMode === 2 ? 68 : 60;
    const speedFovBoost = Math.min(22, (speedKmh / 320) * 20) + (isNitroActive ? 5 : 0);
    const targetFov = baseFov + speedFovBoost;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, delta * 6);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
