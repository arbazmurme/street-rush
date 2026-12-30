// High-frequency mutable telemetry updated every physics frame without triggering React re-renders.
export const telemetry = {
  speedKmh: 0,
  speedMs: 0,
  rpm: 900,
  maxRpm: 8500,
  gear: 1, // -1 = Reverse, 0 = Neutral, 1..6 = Forward gears
  nitro: 100, // 0..100
  isNitroActive: false,
  isDrifting: false,
  driftAngle: 0,
  isBraking: false,
  throttle: 0,
  steerAngle: 0,
  wheelSpin: 0,
  suspensionOffsets: [0, 0, 0, 0], // FL, FR, RL, RR

  // World transform of player vehicle
  position: { x: 0, y: 0.6, z: 0 },
  rotationY: 0,
  velocity: { x: 0, y: 0, z: 0 },

  // Race & mode stats
  distanceMeters: 0,
  elapsedTime: 0,
  timeRemaining: 0,
  score: 0,
  nearMissCount: 0,
  collisionCount: 0,
  collisionIntensity: 0, // Decays over time for HUD flash + camera shake
  lastCollisionTime: 0,
  currentCheckpoint: 0,
  totalCheckpoints: 10,
  nextCheckpointZ: -180,
  wrongWay: false,

  // Traffic positions for minimap [{ x, z, lane }]
  trafficPositions: [],
};

// Shared mutable input state (keyboard + touch)
export const inputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  handbrake: false,
  nitro: false,
};

export function resetTelemetry(mode = 'freeDrive') {
  telemetry.speedKmh = 0;
  telemetry.speedMs = 0;
  telemetry.rpm = 900;
  telemetry.gear = 1;
  telemetry.nitro = 100;
  telemetry.isNitroActive = false;
  telemetry.isDrifting = false;
  telemetry.driftAngle = 0;
  telemetry.isBraking = false;
  telemetry.throttle = 0;
  telemetry.steerAngle = 0;
  telemetry.wheelSpin = 0;
  telemetry.suspensionOffsets = [0, 0, 0, 0];
  telemetry.position = { x: 0, y: 0.65, z: 0 };
  telemetry.rotationY = 0;
  telemetry.velocity = { x: 0, y: 0, z: 0 };
  telemetry.distanceMeters = 0;
  telemetry.elapsedTime = 0;
  telemetry.timeRemaining = mode === 'timeTrial' ? 90 : mode === 'checkpoint' ? 35 : 0;
  telemetry.score = 0;
  telemetry.nearMissCount = 0;
  telemetry.collisionCount = 0;
  telemetry.collisionIntensity = 0;
  telemetry.lastCollisionTime = 0;
  telemetry.currentCheckpoint = 0;
  telemetry.totalCheckpoints = 10;
  telemetry.nextCheckpointZ = -180;
  telemetry.wrongWay = false;
  telemetry.trafficPositions = [];
}
