import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { getBuildingTexture, getRoadTexture } from './ProceduralTextures';
import { telemetry } from '../../store/telemetry';

const SEGMENT_LENGTH = 80;
const SEGMENT_COUNT = 8;
const ROAD_WIDTH = 18;

function RoadSegment({ index, roadTex, buildingTex }) {
  const buildings = useMemo(() => {
    const seed = (index + 1) * 137;
    const list = [];
    for (let i = 0; i < 4; i++) {
      const zOff = -SEGMENT_LENGTH / 2 + i * 20 + 10;
      const leftH = 18 + ((seed + i * 29) % 42);
      const rightH = 20 + ((seed + i * 53) % 48);
      const leftW = 10 + ((seed + i * 11) % 8);
      const rightW = 10 + ((seed + i * 17) % 8);
      list.push({ zOff, leftH, rightH, leftW, rightW });
    }
    return list;
  }, [index]);

  return (
    <group>
      {/* Main 4-lane Asphalt Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[ROAD_WIDTH, SEGMENT_LENGTH]} />
        <meshStandardMaterial map={roadTex} roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Outer Sidewalk / Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-24, -0.04, 0]} receiveShadow>
        <planeGeometry args={[30, SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#111318" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[24, -0.04, 0]} receiveShadow>
        <planeGeometry args={[30, SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#111318" roughness={0.95} />
      </mesh>

      {/* Left & Right Concrete Guardrails */}
      <mesh position={[-ROAD_WIDTH / 2 - 0.35, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.9, SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[ROAD_WIDTH / 2 + 0.35, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.9, SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Orange Reflector Strips on Barriers */}
      {[-25, 0, 25].map((zPos) => (
        <React.Fragment key={zPos}>
          <mesh position={[-ROAD_WIDTH / 2 + 0.02, 0.65, zPos]}>
            <boxGeometry args={[0.05, 0.12, 1.8]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={2.5} />
          </mesh>
          <mesh position={[ROAD_WIDTH / 2 - 0.02, 0.65, zPos]}>
            <boxGeometry args={[0.05, 0.12, 1.8]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={2.5} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Streetlights */}
      {[-20, 20].map((zPos) => (
        <React.Fragment key={`light-${zPos}`}>
          <group position={[-ROAD_WIDTH / 2 - 0.8, 0, zPos]}>
            <mesh position={[0, 3.5, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 7, 8]} />
              <meshStandardMaterial color="#52525b" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[1.1, 6.9, 0]}>
              <boxGeometry args={[2.2, 0.12, 0.35]} />
              <meshStandardMaterial color="#52525b" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[1.9, 6.82, 0]}>
              <boxGeometry args={[0.6, 0.06, 0.25]} />
              <meshStandardMaterial color="#fff7ed" emissive="#fb923c" emissiveIntensity={4} />
            </mesh>
          </group>

          <group position={[ROAD_WIDTH / 2 + 0.8, 0, zPos]}>
            <mesh position={[0, 3.5, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 7, 8]} />
              <meshStandardMaterial color="#52525b" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[-1.1, 6.9, 0]}>
              <boxGeometry args={[2.2, 0.12, 0.35]} />
              <meshStandardMaterial color="#52525b" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[-1.9, 6.82, 0]}>
              <boxGeometry args={[0.6, 0.06, 0.25]} />
              <meshStandardMaterial color="#fff7ed" emissive="#fb923c" emissiveIntensity={4} />
            </mesh>
          </group>
        </React.Fragment>
      ))}

      {/* Roadside Trees & City Skyscrapers */}
      {buildings.map((b, i) => (
        <React.Fragment key={i}>
          {/* Left Skyscraper */}
          <mesh position={[-ROAD_WIDTH / 2 - 12 - b.leftW / 2, b.leftH / 2, b.zOff]}>
            <boxGeometry args={[b.leftW, b.leftH, 14]} />
            <meshStandardMaterial map={buildingTex} roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Right Skyscraper */}
          <mesh position={[ROAD_WIDTH / 2 + 12 + b.rightW / 2, b.rightH / 2, b.zOff]}>
            <boxGeometry args={[b.rightW, b.rightH, 14]} />
            <meshStandardMaterial map={buildingTex} roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Roadside Tree */}
          {i % 2 === 0 && (
            <group position={[-ROAD_WIDTH / 2 - 3.5, 0, b.zOff]}>
              <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.18, 0.25, 2.4, 6]} />
                <meshStandardMaterial color="#451a03" roughness={0.9} />
              </mesh>
              <mesh position={[0, 3.2, 0]}>
                <coneGeometry args={[1.6, 3.4, 7]} />
                <meshStandardMaterial color="#14532d" roughness={0.85} />
              </mesh>
            </group>
          )}
        </React.Fragment>
      ))}
    </group>
  );
}

export function RoadSystem() {
  const roadTex = useMemo(() => getRoadTexture(), []);
  const buildingTex = useMemo(() => getBuildingTexture(), []);
  const segmentRefs = useRef([]);
  const groundRbRef = useRef();

  useFrame(() => {
    const playerZ = telemetry.position.z;
    // Recycle segments so they always span ahead of the player
    const baseIndex = Math.floor(-playerZ / SEGMENT_LENGTH);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const group = segmentRefs.current[i];
      if (!group) continue;
      // Offset: 1 segment behind player, 6 segments ahead
      const segIdx = baseIndex - 1 + i;
      group.position.z = -segIdx * SEGMENT_LENGTH;
    }

    if (groundRbRef.current) {
      groundRbRef.current.setNextKinematicTranslation({ x: 0, y: 0, z: playerZ });
    }
  });

  return (
    <group>
      {/* Player-tracking Physics Road Ground & Highway Guardrails */}
      <RigidBody ref={groundRbRef} type="kinematicPosition" friction={0.6} restitution={0.1}>
        <CuboidCollider args={[30, 0.5, 250]} position={[0, -0.5, 0]} />
        <CuboidCollider args={[0.5, 2.0, 250]} position={[-ROAD_WIDTH / 2 - 0.5, 1.5, 0]} />
        <CuboidCollider args={[0.5, 2.0, 250]} position={[ROAD_WIDTH / 2 + 0.5, 1.5, 0]} />
      </RigidBody>

      {/* Pooled Visual Highway Segments */}
      {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
        <group
          key={i}
          ref={(el) => (segmentRefs.current[i] = el)}
          position={[0, 0, -(i - 1) * SEGMENT_LENGTH]}
        >
          <RoadSegment index={i} roadTex={roadTex} buildingTex={buildingTex} />
        </group>
      ))}
    </group>
  );
}
