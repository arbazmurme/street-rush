import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getCarSpec } from './carSpecs';
import { telemetry } from '../../store/telemetry';

/**
 * Creates a sculpted side-profile silhouette for a sports car body
 * and extrudes it along the width axis for realistic aerodynamic contours.
 */
function createCarBodyGeometry(style, length, width, height) {
  const halfL = length / 2;
  const shape = new THREE.Shape();

  if (style === 'hypercar') {
    shape.moveTo(-halfL, 0.17);
    shape.lineTo(halfL - 0.14, 0.15);
    shape.quadraticCurveTo(halfL + 0.08, 0.24, halfL - 0.04, 0.4);
    shape.lineTo(halfL * 0.44, 0.54);
    shape.lineTo(halfL * 0.06, height * 0.92);
    shape.lineTo(-halfL * 0.34, height * 0.94);
    shape.lineTo(-halfL * 0.84, 0.62);
    shape.lineTo(-halfL, 0.56);
    shape.lineTo(-halfL, 0.17);
  } else if (style === 'muscle') {
    shape.moveTo(-halfL, 0.18);
    shape.lineTo(halfL, 0.18);
    shape.lineTo(halfL, 0.52);
    shape.lineTo(halfL * 0.38, 0.6);
    shape.lineTo(halfL * 0.08, height * 0.96);
    shape.lineTo(-halfL * 0.4, height * 0.96);
    shape.lineTo(-halfL * 0.78, 0.66);
    shape.lineTo(-halfL, 0.62);
    shape.lineTo(-halfL, 0.18);
  } else if (style === 'tuner') {
    shape.moveTo(-halfL, 0.17);
    shape.lineTo(halfL - 0.05, 0.17);
    shape.quadraticCurveTo(halfL + 0.05, 0.3, halfL - 0.06, 0.46);
    shape.lineTo(halfL * 0.4, 0.56);
    shape.lineTo(halfL * 0.06, height * 0.96);
    shape.lineTo(-halfL * 0.38, height * 0.96);
    shape.lineTo(-halfL * 0.82, 0.6);
    shape.lineTo(-halfL, 0.54);
    shape.lineTo(-halfL, 0.17);
  } else {
    // supercar
    shape.moveTo(-halfL, 0.17);
    shape.lineTo(halfL - 0.1, 0.16);
    shape.quadraticCurveTo(halfL + 0.06, 0.27, halfL - 0.05, 0.43);
    shape.lineTo(halfL * 0.44, 0.55);
    shape.lineTo(halfL * 0.06, height * 0.93);
    shape.lineTo(-halfL * 0.34, height * 0.93);
    shape.lineTo(-halfL * 0.82, 0.6);
    shape.lineTo(-halfL, 0.56);
    shape.lineTo(-halfL, 0.17);
  }

  const extrudeWidth = width * 0.84;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeWidth,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 16,
  });

  geo.translate(0, 0, -extrudeWidth / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a flush, sloped glass canopy that matches the windshield and roof profile
 * without protruding above the hood.
 */
function createCanopyGeometry(length, width, height) {
  const halfL = length / 2;
  const shape = new THREE.Shape();

  shape.moveTo(-halfL * 0.66, 0.62);
  shape.lineTo(halfL * 0.36, 0.58);
  shape.lineTo(halfL * 0.05, height * 0.95);
  shape.lineTo(-halfL * 0.33, height * 0.95);
  shape.lineTo(-halfL * 0.66, 0.62);

  const canopyWidth = width * 0.68;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: canopyWidth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.02,
    bevelSegments: 3,
  });

  geo.translate(0, 0, -canopyWidth / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

const Wheel = React.forwardRef(({ radius, width, rimColor, isLeft }, ref) => {
  const spokeAngles = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);
  const outerOffset = isLeft ? -width * 0.44 : width * 0.44;
  return (
    <group ref={ref}>
      {/* Grooved Rubber Tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 28]} />
        <meshStandardMaterial color="#16161a" roughness={0.85} metalness={0.08} />
      </mesh>
      {/* Metallic Rim Barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.68, radius * 0.68, width + 0.015, 24]} />
        <meshStandardMaterial color="#27272a" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Bright Rim Lip */}
      <mesh position={[outerOffset, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[radius * 0.66, 0.02, 8, 28]} />
        <meshStandardMaterial color={rimColor === '#18181b' ? '#a1a1aa' : rimColor} roughness={0.2} metalness={0.95} />
      </mesh>
      {/* 5-Spoke Alloy Rim */}
      {spokeAngles.map((angle, idx) => (
        <mesh
          key={idx}
          position={[outerOffset, Math.cos(angle) * radius * 0.32, Math.sin(angle) * radius * 0.32]}
          rotation={[angle, 0, 0]}
        >
          <boxGeometry args={[0.035, radius * 0.62, 0.05]} />
          <meshStandardMaterial
            color={rimColor === '#18181b' ? '#d4d4d8' : rimColor}
            roughness={0.2}
            metalness={0.95}
          />
        </mesh>
      ))}
      {/* Center Lock Nut */}
      <mesh position={[isLeft ? -width * 0.48 : width * 0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
        <meshStandardMaterial color="#f97316" roughness={0.25} metalness={0.85} />
      </mesh>
      {/* Brake Caliper */}
      <mesh position={[isLeft ? width * 0.05 : -width * 0.05, radius * 0.28, 0]}>
        <boxGeometry args={[0.09, 0.14, 0.14]} />
        <meshStandardMaterial color="#f97316" roughness={0.35} metalness={0.6} />
      </mesh>
    </group>
  );
});

export function SportsCarModel({
  carId = 'apex-gt',
  customization,
  isPlayer = false,
  animateWheels = true,
}) {
  const spec = getCarSpec(carId);
  const { width, height, length, wheelRadius, wheelWidth, wheelBase, trackWidth } = spec.dimensions;

  const color = customization?.color || spec.defaultColor;
  const rimColor = customization?.rimColor || spec.rimColor;
  const hasSpoiler = customization?.spoiler ?? true;
  const hasNeon = customization?.neonUnderglow ?? false;

  const bodyGeo = useMemo(
    () => createCarBodyGeometry(spec.bodyStyle, length, width, height),
    [spec.bodyStyle, length, width, height]
  );

  const canopyGeo = useMemo(
    () => createCanopyGeometry(length, width, height),
    [length, width, height]
  );

  const flRef = useRef();
  const frRef = useRef();
  const rlRef = useRef();
  const rrRef = useRef();
  const flSteerRef = useRef();
  const frSteerRef = useRef();
  const tailLightMatRef = useRef();
  const nitroFlameLeftRef = useRef();
  const nitroFlameRightRef = useRef();

  const frontZ = -wheelBase / 2;
  const rearZ = wheelBase / 2;
  const halfTrack = trackWidth / 2;

  useFrame((_, delta) => {
    if (!animateWheels) return;

    if (isPlayer) {
      const steer = telemetry.steerAngle;
      if (flSteerRef.current) flSteerRef.current.rotation.y = steer;
      if (frSteerRef.current) frSteerRef.current.rotation.y = steer;

      const spinDelta = (telemetry.speedMs / wheelRadius) * delta;
      [flRef, frRef, rlRef, rrRef].forEach((r, idx) => {
        if (r.current) {
          r.current.rotation.x -= spinDelta;
          r.current.position.y = telemetry.suspensionOffsets[idx] || 0;
        }
      });

      if (tailLightMatRef.current) {
        tailLightMatRef.current.emissiveIntensity = telemetry.isBraking ? 6.5 : 2.2;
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
      [flRef, frRef, rlRef, rrRef].forEach((r) => {
        if (r.current) r.current.rotation.x -= delta * 2.5;
      });
    }
  });

  return (
    <group>
      {/* Main Sculpted Car Body */}
      <mesh geometry={bodyGeo} castShadow receiveShadow position={[0, -0.04, 0]}>
        <meshPhysicalMaterial
          color={color}
          metalness={0.68}
          roughness={0.16}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          envMapIntensity={1.8}
        />
      </mesh>

      {/* Flush Sculpted Tinted Glass Canopy */}
      <mesh geometry={canopyGeo} castShadow position={[0, -0.02, 0]}>
        <meshPhysicalMaterial
          color="#09090b"
          metalness={0.2}
          roughness={0.05}
          clearcoat={1}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Flared Wheel Arch Fenders */}
      {[
        [-halfTrack + 0.05, wheelRadius * 0.95, frontZ],
        [halfTrack - 0.05, wheelRadius * 0.95, frontZ],
        [-halfTrack + 0.05, wheelRadius * 0.95, rearZ],
        [halfTrack - 0.05, wheelRadius * 0.95, rearZ],
      ].map((pos, idx) => (
        <mesh key={`arch-${idx}`} position={pos} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[wheelRadius + 0.08, 0.055, 8, 16, Math.PI]} />
          <meshPhysicalMaterial color={color} metalness={0.65} roughness={0.18} clearcoat={1} />
        </mesh>
      ))}

      {/* Side Air Intakes */}
      <mesh position={[-width * 0.45, 0.36, 0.35]}>
        <boxGeometry args={[0.06, 0.22, 0.72]} />
        <meshStandardMaterial color="#111113" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[width * 0.45, 0.36, 0.35]}>
        <boxGeometry args={[0.06, 0.22, 0.72]} />
        <meshStandardMaterial color="#111113" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Side Mirrors */}
      <mesh position={[-width * 0.48, height * 0.56, -length * 0.14]} castShadow>
        <boxGeometry args={[0.16, 0.07, 0.12]} />
        <meshPhysicalMaterial color={color} metalness={0.65} roughness={0.18} clearcoat={1} />
      </mesh>
      <mesh position={[width * 0.48, height * 0.56, -length * 0.14]} castShadow>
        <boxGeometry args={[0.16, 0.07, 0.12]} />
        <meshPhysicalMaterial color={color} metalness={0.65} roughness={0.18} clearcoat={1} />
      </mesh>

      {/* Cockpit Steering Wheel (visible in Cockpit camera) */}
      <mesh position={[-width * 0.18, height * 0.55, -length * 0.15]} rotation={[0.3, 0, 0]}>
        <torusGeometry args={[0.13, 0.02, 8, 20]} />
        <meshStandardMaterial color="#18181b" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Carbon Fiber Front Splitter & Grille */}
      <mesh position={[0, 0.12, -length / 2 - 0.04]} castShadow>
        <boxGeometry args={[width * 0.94, 0.05, 0.24]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.24, -length / 2 + 0.02]}>
        <boxGeometry args={[width * 0.62, 0.14, 0.06]} />
        <meshStandardMaterial color="#09090b" roughness={0.7} metalness={0.4} />
      </mesh>

      {/* Side Skirts */}
      <mesh position={[-width * 0.46, 0.14, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, wheelBase * 0.86]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[width * 0.46, 0.14, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, wheelBase * 0.86]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Rear Diffuser */}
      <mesh position={[0, 0.16, length / 2 + 0.02]} castShadow>
        <boxGeometry args={[width * 0.86, 0.12, 0.18]} />
        <meshStandardMaterial color="#111113" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* Optional Carbon GT Rear Wing Spoiler */}
      {hasSpoiler && (
        <group position={[0, height * 0.72, length / 2 - 0.18]}>
          <mesh position={[-width * 0.28, -0.1, 0]} castShadow>
            <boxGeometry args={[0.04, 0.22, 0.14]} />
            <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[width * 0.28, -0.1, 0]} castShadow>
            <boxGeometry args={[0.04, 0.22, 0.14]} />
            <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.03, 0.04]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[width * 0.94, 0.04, 0.26]} />
            <meshPhysicalMaterial color="#18181b" metalness={0.5} roughness={0.2} clearcoat={0.9} />
          </mesh>
        </group>
      )}

      {/* LED Headlights */}
      <mesh position={[-width * 0.34, 0.34, -length / 2 + 0.05]}>
        <boxGeometry args={[0.32, 0.07, 0.12]} />
        <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={4.5} />
      </mesh>
      <mesh position={[width * 0.34, 0.34, -length / 2 + 0.05]}>
        <boxGeometry args={[0.32, 0.07, 0.12]} />
        <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={4.5} />
      </mesh>

      {/* Full-Width LED Tail Light Bar */}
      <mesh position={[0, 0.44, length / 2 + 0.02]}>
        <boxGeometry args={[width * 0.84, 0.065, 0.06]} />
        <meshStandardMaterial
          ref={tailLightMatRef}
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={2.5}
        />
      </mesh>

      {/* Dual Exhaust Tips + Nitro Flame Cones */}
      <group position={[-width * 0.24, 0.2, length / 2 + 0.04]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.12, 12]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh ref={nitroFlameLeftRef} visible={false} position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.1, 0.85, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
      </group>
      <group position={[width * 0.24, 0.2, length / 2 + 0.04]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.12, 12]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh ref={nitroFlameRightRef} visible={false} position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.1, 0.85, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Optional Neon Underglow */}
      {hasNeon && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.9, length * 0.85]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* 4 Wheels with Steering & Suspension */}
      <group position={[-halfTrack, wheelRadius - 0.03, frontZ]} ref={flSteerRef}>
        <Wheel ref={flRef} radius={wheelRadius} width={wheelWidth} rimColor={rimColor} isLeft />
      </group>
      <group position={[halfTrack, wheelRadius - 0.03, frontZ]} ref={frSteerRef}>
        <Wheel ref={frRef} radius={wheelRadius} width={wheelWidth} rimColor={rimColor} isLeft={false} />
      </group>
      <group position={[-halfTrack, wheelRadius - 0.03, rearZ]}>
        <Wheel ref={rlRef} radius={wheelRadius} width={wheelWidth} rimColor={rimColor} isLeft />
      </group>
      <group position={[halfTrack, wheelRadius - 0.03, rearZ]}>
        <Wheel ref={rrRef} radius={wheelRadius} width={wheelWidth} rimColor={rimColor} isLeft={false} />
      </group>
    </group>
  );
}
