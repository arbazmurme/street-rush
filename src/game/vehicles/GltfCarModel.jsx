import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { getCarSpec } from './carSpecs';
import { telemetry } from '../../store/telemetry';
import { SportsCarModel } from './SportsCarModel';

/**
 * Loads an optimized GLB vehicle model, hides any unwanted pedestal/cloth meshes,
 * attaches separate wheels if needed (e.g., chassis-draco.glb + wheel-draco.glb),
 * normalizes scale and ground height via Box3, applies Garage paint/rim customizations,
 * and animates wheels + brake lights + nitro flames.
 */
function LoadedGltfCar({ gltfPath, gltfRotationY = 0, carId, customization, isPlayer, animateWheels }) {
  const { scene } = useGLTF(gltfPath, '/draco/');
  const wheelGltf = useGLTF('/models/wheel-draco.glb', '/draco/');
  const spec = getCarSpec(carId);
  const color = customization?.color || spec.defaultColor;
  const rimColor = customization?.rimColor || spec.rimColor;
  const hasNeon = customization?.neonUnderglow ?? false;

  const { clonedScene, normScale, offsetPos, wheels, separateWheels, bodyMats, tailMat, rimMats, clonedMats } = useMemo(() => {
    const clone = scene.clone(true);
    const foundWheels = { fl: null, fr: null, rl: null, rr: null };
    const foundBodyMats = [];
    let foundTailMat = null;
    const foundRimMats = [];
    const allClonedMats = [];

    clone.traverse((obj) => {
      const lower = (obj.name || '').toLowerCase();

      // Hide pedestal/cloth mesh in ToyCar.glb so only the car renders
      if (lower === 'fabric' || lower.startsWith('camera')) {
        obj.visible = false;
        return;
      }

      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;

        if (obj.material) {
          obj.material = obj.material.clone();
          allClonedMats.push(obj.material);
          const matName = (obj.material.name || '').toLowerCase();

          if (
            matName.includes('body_color') ||
            matName === 'bodypaint' ||
            objNameIsBody(lower)
          ) {
            obj.material.metalness = 0.65;
            obj.material.roughness = 0.16;
            if ('clearcoat' in obj.material) {
              obj.material.clearcoat = 1.0;
              obj.material.clearcoatRoughness = 0.06;
            }
            foundBodyMats.push(obj.material);
          }

          if (matName.includes('taillight') || matName.includes('brakelight') || lower === 'lights_red') {
            obj.material.emissive = new THREE.Color('#ef4444');
            obj.material.emissiveIntensity = 2.0;
            foundTailMat = obj.material;
          }

          if (lower.startsWith('rim') || matName.includes('metal_chrome')) {
            foundRimMats.push(obj.material);
          }
        }
      }

      if (lower === 'wheel_fl' || lower === 'wheel-front-left') foundWheels.fl = obj;
      else if (lower === 'wheel_fr' || lower === 'wheel-front-right') foundWheels.fr = obj;
      else if (lower === 'wheel_rl' || lower === 'wheel-back-left') foundWheels.rl = obj;
      else if (lower === 'wheel_rr' || lower === 'wheel-back-right') foundWheels.rr = obj;
    });

    // Compute bounding box from visible meshes only
    clone.rotation.y = gltfRotationY;
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3();
    clone.traverse((obj) => {
      if (obj.isMesh && obj.visible) {
        box.expandByObject(obj);
      }
    });

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetLen = carId === 'titan-muscle' ? spec.dimensions.length * 0.88 : spec.dimensions.length;
    const maxHoriz = Math.max(size.z, size.x, 0.01);
    const scale = targetLen / maxHoriz;
    const ox = -center.x * scale;
    // Lift chassis-draco slightly so separate wheels sit cleanly on Y=0
    const extraLift = carId === 'drift-s15' ? 0.14 : 0;
    const oy = -box.min.y * scale + extraLift;
    const oz = -center.z * scale;

    // Build 4 separate wheel instances for chassis-draco.glb (KAZE RS-86)
    let sepWheels = null;
    if (carId === 'drift-s15' && wheelGltf?.scene) {
      const makeWheel = (mirror) => {
        const w = wheelGltf.scene.clone(true);
        w.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        if (mirror) w.rotation.y = Math.PI;
        return w;
      };
      sepWheels = {
        fl: makeWheel(false),
        fr: makeWheel(true),
        rl: makeWheel(false),
        rr: makeWheel(true),
      };
    }

    return {
      clonedScene: clone,
      normScale: scale,
      offsetPos: [ox, oy, oz],
      wheels: foundWheels,
      separateWheels: sepWheels,
      bodyMats: foundBodyMats,
      tailMat: foundTailMat,
      rimMats: foundRimMats,
      clonedMats: allClonedMats,
    };
  }, [scene, wheelGltf, gltfRotationY, carId, spec.dimensions.length]);

  // Dispose cloned GPU materials on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      clonedMats.forEach((m) => m.dispose());
    };
  }, [clonedMats]);

  useEffect(() => {
    bodyMats.forEach((m) => m.color.set(color));
    if (rimColor !== '#18181b') {
      rimMats.forEach((m) => m.color.set(rimColor));
    }
  }, [color, rimColor, bodyMats, rimMats]);

  const nitroFlameLeftRef = useRef();
  const nitroFlameRightRef = useRef();
  const sepFlSteerRef = useRef();
  const sepFrSteerRef = useRef();
  const sepFlRef = useRef();
  const sepFrRef = useRef();
  const sepRlRef = useRef();
  const sepRrRef = useRef();

  useFrame((_, delta) => {
    if (!animateWheels) return;

    if (isPlayer) {
      const spinDelta = (telemetry.speedMs / spec.dimensions.wheelRadius) * delta;
      [wheels.fl, wheels.fr, wheels.rl, wheels.rr].forEach((w) => {
        if (w) w.rotation.x -= spinDelta;
      });
      if (wheels.fl) wheels.fl.rotation.y = telemetry.steerAngle;
      if (wheels.fr) wheels.fr.rotation.y = telemetry.steerAngle;

      if (sepFlSteerRef.current) sepFlSteerRef.current.rotation.y = telemetry.steerAngle;
      if (sepFrSteerRef.current) sepFrSteerRef.current.rotation.y = telemetry.steerAngle;
      [sepFlRef, sepFrRef, sepRlRef, sepRrRef].forEach((r) => {
        if (r.current) r.current.rotation.x -= spinDelta;
      });

      if (tailMat) {
        tailMat.emissiveIntensity = telemetry.isBraking ? 6.5 : 2.0;
      }

      const nitroScale = telemetry.isNitroActive ? 0.9 + Math.random() * 0.5 : 0;
      if (nitroFlameLeftRef.current) {
        nitroFlameLeftRef.current.visible = telemetry.isNitroActive;
        nitroFlameLeftRef.current.scale.set(1, 1, nitroScale);
      }
      if (nitroFlameRightRef.current) {
        nitroFlameRightRef.current.visible = telemetry.isNitroActive;
        nitroFlameRightRef.current.scale.set(1, 1, nitroScale);
      }
    } else {
      [wheels.fl, wheels.fr, wheels.rl, wheels.rr].forEach((w) => {
        if (w) w.rotation.x -= delta * 2.5;
      });
      [sepFlRef, sepFrRef, sepRlRef, sepRrRef].forEach((r) => {
        if (r.current) r.current.rotation.x -= delta * 2.5;
      });
    }
  });

  const { width, length, wheelBase, trackWidth } = spec.dimensions;
  const frontZ = -wheelBase / 2 + 0.08;
  const rearZ = wheelBase / 2 - 0.05;
  const halfTrack = trackWidth / 2 - 0.06;

  return (
    <group>
      <primitive object={clonedScene} scale={normScale} position={offsetPos} />

      {/* Separate wheels for KAZE RS-86 (chassis-draco.glb) */}
      {separateWheels && (
        <group>
          <group ref={sepFlSteerRef} position={[-halfTrack, 0.34, frontZ]}>
            <group ref={sepFlRef}>
              <primitive object={separateWheels.fl} scale={1.0} />
            </group>
          </group>
          <group ref={sepFrSteerRef} position={[halfTrack, 0.34, frontZ]}>
            <group ref={sepFrRef}>
              <primitive object={separateWheels.fr} scale={1.0} />
            </group>
          </group>
          <group ref={sepRlRef} position={[-halfTrack, 0.34, rearZ]}>
            <primitive object={separateWheels.rl} scale={1.0} />
          </group>
          <group ref={sepRrRef} position={[halfTrack, 0.34, rearZ]}>
            <primitive object={separateWheels.rr} scale={1.0} />
          </group>
        </group>
      )}

      {/* Nitro Exhaust Flame Cones */}
      <mesh
        ref={nitroFlameLeftRef}
        visible={false}
        position={[-width * 0.24, 0.22, length / 2 + 0.38]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <coneGeometry args={[0.1, 0.85, 10]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
      </mesh>
      <mesh
        ref={nitroFlameRightRef}
        visible={false}
        position={[width * 0.24, 0.22, length / 2 + 0.38]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <coneGeometry args={[0.1, 0.85, 10]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
      </mesh>

      {/* Optional Neon Underglow */}
      {hasNeon && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.9, length * 0.85]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function objNameIsBody(lower) {
  return lower === 'body' || lower === 'chassis';
}

class GltfErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function CarRenderer({ carId, customization, isPlayer = false, animateWheels = true }) {
  const spec = getCarSpec(carId);
  const fallback = (
    <SportsCarModel
      carId={carId}
      customization={customization}
      isPlayer={isPlayer}
      animateWheels={animateWheels}
    />
  );

  if (!spec.gltfPath) return fallback;

  return (
    <GltfErrorBoundary fallback={fallback}>
      <React.Suspense fallback={fallback}>
        <LoadedGltfCar
          gltfPath={spec.gltfPath}
          gltfRotationY={spec.gltfRotationY || 0}
          carId={carId}
          customization={customization}
          isPlayer={isPlayer}
          animateWheels={animateWheels}
        />
      </React.Suspense>
    </GltfErrorBoundary>
  );
}

// Preload only the default starter car on boot to keep initial load fast;
// other car GLBs load on-demand when selected in Car Selection.
useGLTF.preload('/models/ferrari.glb', '/draco/');
