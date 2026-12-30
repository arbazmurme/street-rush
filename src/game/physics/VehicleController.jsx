import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { CarRenderer } from '../vehicles/GltfCarModel';
import { getCarSpec } from '../vehicles/carSpecs';
import { inputState, telemetry } from '../../store/telemetry';
import { useGameStore } from '../../store/useGameStore';
import { audioService } from '../../services/audioService';

const GEAR_RATIOS = [0, 3.4, 2.35, 1.72, 1.32, 1.04, 0.84];

export function VehicleController() {
  const selectedCarId = useGameStore((s) => s.selectedCarId);
  const customization = useGameStore((s) => s.customizations[s.selectedCarId]);
  const resetSignal = useGameStore((s) => s.resetSignal);
  const runId = useGameStore((s) => s.runId);
  const screen = useGameStore((s) => s.screen);

  const spec = getCarSpec(selectedCarId);
  const rigidBodyRef = useRef();
  const visualChassisRef = useRef();

  // Internal physics state
  const steerRef = useRef(0);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const rollRef = useRef(0);
  const prevGearRef = useRef(1);
  const lastCollisionCooldownRef = useRef(0);

  // Upgrade multipliers from Garage
  const engineMult = 1 + ((customization?.engineLevel || 1) - 1) * 0.1;
  const nitroMult = 1 + ((customization?.nitroLevel || 1) - 1) * 0.15;
  const handlingMult = 1 + ((customization?.handlingLevel || 1) - 1) * 0.08;

  // Reset vehicle on R key or new run
  useEffect(() => {
    const rb = rigidBodyRef.current;
    if (!rb) return;
    const currentPos = rb.translation();
    const targetZ = resetSignal > 0 && runId > 0 ? currentPos.z : 0;
    rb.setTranslation({ x: 0, y: 0.85, z: targetZ }, true);
    rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
    rb.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    yawRef.current = 0;
    steerRef.current = 0;
  }, [resetSignal, runId]);

  useFrame((_, rawDelta) => {
    const rb = rigidBodyRef.current;
    if (!rb) return;

    const delta = Math.min(rawDelta, 0.05);
    const isPlaying = screen === 'playing';

    const pos = rb.translation();
    const vel = rb.linvel();

    // Forward vector in world space (car faces -Z at yaw=0)
    const sinY = Math.sin(yawRef.current);
    const cosY = Math.cos(yawRef.current);
    const forwardX = -sinY;
    const forwardZ = -cosY;
    const rightX = cosY;
    const rightZ = -sinY;

    // Decompose velocity into forward & lateral components
    const forwardSpeed = vel.x * forwardX + vel.z * forwardZ;
    const lateralSpeed = vel.x * rightX + vel.z * rightZ;
    const speedMs = Math.hypot(vel.x, vel.z);
    const speedKmh = speedMs * 3.6;

    if (!isPlaying) {
      // Freeze velocity cleanly when paused
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // Read inputs
    const throttleInput = inputState.forward ? 1 : 0;
    const brakeInput = inputState.backward ? 1 : 0;
    const steerInput = (inputState.left ? 1 : 0) - (inputState.right ? 1 : 0);
    const handbrake = inputState.handbrake;
    const wantsNitro = inputState.nitro && telemetry.nitro > 1 && throttleInput > 0;

    // Smooth steering with speed-sensitive reduction
    const speedFactor = Math.max(0.35, 1 - speedKmh / 380);
    const targetSteer = steerInput * spec.physics.maxSteer * speedFactor * handlingMult;
    steerRef.current = THREE.MathUtils.lerp(steerRef.current, targetSteer, delta * 9);

    // Nitro logic
    if (wantsNitro) {
      telemetry.nitro = Math.max(0, telemetry.nitro - delta * (24 / nitroMult));
      telemetry.isNitroActive = true;
    } else {
      telemetry.isNitroActive = false;
      // Passive + drift recharge
      const rechargeRate = telemetry.isDrifting ? 9 : 2.5;
      telemetry.nitro = Math.min(100, telemetry.nitro + delta * rechargeRate);
    }

    // Longitudinal forces
    const maxSpeed = spec.physics.maxSpeedMs * engineMult * (wantsNitro ? 1.18 : 1);
    const driveForce = spec.physics.maxForce * engineMult * (wantsNitro ? 1.55 * nitroMult : 1);

    let netForwardAccel = 0;
    let isBraking = false;

    if (throttleInput > 0) {
      if (forwardSpeed < maxSpeed) {
        netForwardAccel += (driveForce / spec.physics.mass) * throttleInput;
      }
    }

    if (brakeInput > 0) {
      if (forwardSpeed > 1.5) {
        // Braking
        netForwardAccel -= spec.physics.brakeForce / spec.physics.mass;
        isBraking = true;
      } else if (forwardSpeed > -18) {
        // Reverse gear
        netForwardAccel -= (driveForce * 0.55) / spec.physics.mass;
      }
    }

    if (handbrake) {
      isBraking = true;
      netForwardAccel -= Math.sign(forwardSpeed) * 9.5;
    }

    // Aerodynamic drag + rolling resistance
    const drag = 0.0042 * forwardSpeed * Math.abs(forwardSpeed) + forwardSpeed * 0.22;
    netForwardAccel -= drag;

    // Lateral tire grip & drifting
    const isDrifting = (handbrake || Math.abs(lateralSpeed) > 4.2) && speedKmh > 25;
    const gripFactor = handbrake
      ? spec.physics.driftGrip * 0.7
      : isDrifting
      ? spec.physics.driftGrip
      : spec.physics.grip * handlingMult;

    // Apply steering yaw rate proportional to forward speed
    const turnDirection = forwardSpeed >= -0.5 ? 1 : -1;
    const turnEffectiveness = Math.min(1, speedMs / 6);
    const driftTurnBoost = handbrake ? 1.38 : 1.0;
    yawRef.current += steerRef.current * spec.physics.steerSpeed * turnEffectiveness * driftTurnBoost * turnDirection * delta;

    // Recompute new forward/lateral velocities
    const newForwardSpeed = forwardSpeed + netForwardAccel * delta;
    const lateralDamping = Math.exp(-gripFactor * 11 * delta);
    const newLateralSpeed = lateralSpeed * lateralDamping;

    const newSinY = Math.sin(yawRef.current);
    const newCosY = Math.cos(yawRef.current);
    const newForwardX = -newSinY;
    const newForwardZ = -newCosY;
    const newRightX = newCosY;
    const newRightZ = -newSinY;

    const vx = newForwardX * newForwardSpeed + newRightX * newLateralSpeed;
    const vz = newForwardZ * newForwardSpeed + newRightZ * newLateralSpeed;

  // Keep car grounded on road plane (prevent falling through world)
    const clampedVy = pos.y <= 0.05 && vel.y < 0 ? 0 : vel.y;
    rb.setLinvel({ x: vx, y: clampedVy, z: vz }, true);
    if (pos.y < -0.2) {
      rb.setTranslation({ x: pos.x, y: 0.05, z: pos.z }, true);
    }

    const quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawRef.current);
    rb.setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w }, true);

    // Visual Suspension: Pitch (squat/dive) & Roll (cornering lean)
    const targetPitch = THREE.MathUtils.clamp(-netForwardAccel * 0.0028, -0.045, 0.045);
    const targetRoll = THREE.MathUtils.clamp(lateralSpeed * 0.0085 + steerRef.current * 0.04, -0.08, 0.08);
    pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitch, delta * 10);
    rollRef.current = THREE.MathUtils.lerp(rollRef.current, targetRoll, delta * 10);

    if (visualChassisRef.current) {
      visualChassisRef.current.rotation.x = pitchRef.current;
      visualChassisRef.current.rotation.z = rollRef.current;
      // Subtle road surface micro-vibration at high speed
      const roadBump = speedKmh > 20 ? Math.sin(pos.z * 0.8) * 0.008 * Math.min(1, speedKmh / 180) : 0;
      visualChassisRef.current.position.y = roadBump;
    }

    // Gear & RPM calculation
    let gear = 1;
    if (forwardSpeed < -1.0) {
      gear = -1; // Reverse
    } else {
      const thresholds = [0, 48, 92, 142, 198, 255];
      for (let g = 1; g <= 6; g++) {
        if (speedKmh >= thresholds[g - 1]) gear = g;
      }
    }

    if (gear !== prevGearRef.current && gear > prevGearRef.current && gear > 1) {
      audioService.playGearShift();
    }
    prevGearRef.current = gear;

    const gearRatio = GEAR_RATIOS[Math.abs(gear)] || 1;
    const rawRpm = 950 + (Math.abs(forwardSpeed) * 3.6 * gearRatio * 26);
    const rpm = Math.min(telemetry.maxRpm, Math.max(900, rawRpm + (wantsNitro ? 900 : 0)));

    // Update high-frequency telemetry
    telemetry.speedMs = speedMs;
    telemetry.speedKmh = Math.round(speedKmh);
    telemetry.rpm = Math.round(rpm);
    telemetry.gear = gear;
    telemetry.isDrifting = isDrifting;
    telemetry.driftAngle = Math.atan2(lateralSpeed, Math.abs(forwardSpeed) + 1);
    telemetry.isBraking = isBraking;
    telemetry.throttle = throttleInput;
    telemetry.steerAngle = steerRef.current;
    telemetry.position = { x: pos.x, y: pos.y, z: pos.z };
    telemetry.rotationY = yawRef.current;
    telemetry.velocity = { x: vx, y: vel.y, z: vz };

    // Distance travelled (moving forward along -Z)
    if (forwardSpeed > 0.5) {
      telemetry.distanceMeters += forwardSpeed * delta;
    }

    // Suspension wheel offsets for visual bounce
    telemetry.suspensionOffsets = [
      pitchRef.current * 0.4 - rollRef.current * 0.3,
      pitchRef.current * 0.4 + rollRef.current * 0.3,
      -pitchRef.current * 0.4 - rollRef.current * 0.3,
      -pitchRef.current * 0.4 + rollRef.current * 0.3,
    ];

    // Decay collision intensity
    if (telemetry.collisionIntensity > 0) {
      telemetry.collisionIntensity = Math.max(0, telemetry.collisionIntensity - delta * 2.2);
    }

    // Update audio engine
    audioService.updateTelemetry(telemetry);
  });

  const handleCollision = () => {
    const now = performance.now();
    if (now - lastCollisionCooldownRef.current < 450) return;
    if (telemetry.speedKmh < 12) return;

    lastCollisionCooldownRef.current = now;
    const intensity = Math.min(1, telemetry.speedKmh / 180);
    telemetry.collisionCount += 1;
    telemetry.collisionIntensity = Math.max(telemetry.collisionIntensity, intensity);
    telemetry.lastCollisionTime = now;
    audioService.playCollision(intensity);
  };

  const { width, height, length } = spec.dimensions;

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[0, 0.85, 0]}
      mass={spec.physics.mass}
      colliders={false}
      enabledRotations={[false, true, false]}
      linearDamping={0.15}
      onCollisionEnter={handleCollision}
      name="player-car"
    >
      <CuboidCollider args={[width * 0.48, height * 0.45, length * 0.48]} position={[0, 0.55, 0]} />
      <group ref={visualChassisRef}>
        <CarRenderer carId={selectedCarId} customization={customization} isPlayer />
      </group>
    </RigidBody>
  );
}
