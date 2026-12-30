import { create } from 'zustand';
import { CAR_SPECS } from '../game/vehicles/carSpecs';
import { resetTelemetry } from './telemetry';

const DEFAULT_CUSTOMIZATIONS = CAR_SPECS.reduce((acc, car) => {
  acc[car.id] = {
    color: car.defaultColor,
    rimColor: car.rimColor,
    spoiler: true,
    neonUnderglow: false,
    engineLevel: 1, // 1..3
    nitroLevel: 1,  // 1..3
    handlingLevel: 1, // 1..3
  };
  return acc;
}, {});

export const GAME_MODES = [
  {
    id: 'freeDrive',
    name: 'FREE DRIVE',
    subtitle: 'Open Highway Cruise',
    description: 'Explore the endless neon-lit metropolis and highway at your own pace with light traffic.',
    badge: 'NO LIMITS',
  },
  {
    id: 'timeTrial',
    name: 'TIME TRIAL',
    subtitle: '90s Sprint Challenge',
    description: 'Cover maximum distance and rack up drift & speed points before the 90-second clock hits zero.',
    badge: '90 SEC',
  },
  {
    id: 'trafficChallenge',
    name: 'TRAFFIC CHALLENGE',
    subtitle: 'High-Speed Weaving',
    description: 'Dense highway traffic. Earn near-miss combos at high speed. 3 heavy crashes and your run ends!',
    badge: '3 LIVES',
  },
  {
    id: 'checkpoint',
    name: 'CHECKPOINT RACING',
    subtitle: '10-Gate Rush',
    description: 'Blast through 10 highway checkpoints before the countdown expires. Each gate adds bonus time.',
    badge: '10 GATES',
  },
];

export const useGameStore = create((set, get) => ({
  // Screen navigation: 'loading' | 'menu' | 'playing' | 'paused' | 'garage' | 'carSelect' | 'settings' | 'controls' | 'results' | 'gameover'
  screen: 'loading',
  previousScreen: 'menu',
  hasActiveSession: false,
  loadingProgress: 0,
  loadingMessage: 'Initializing 3D Engine...',

  // Game Mode & Run state
  gameMode: 'freeDrive',
  runId: 0,
  resetSignal: 0,
  cameraMode: 0, // 0: Chase, 1: Hood, 2: Cockpit

  // Selected car & customizations
  selectedCarId: 'apex-gt',
  customizations: DEFAULT_CUSTOMIZATIONS,

  // Player persistence stats
  playerStats: {
    credits: 25000,
    highScores: {
      freeDrive: 0,
      timeTrial: 0,
      trafficChallenge: 0,
      checkpoint: 0,
    },
    bestDistance: 0,
    totalDistanceKm: 0,
  },

  // Race / Game Over summary
  lastRunResult: null,

  // Settings
  settings: {
    graphicsQuality: 'high', // 'low' | 'medium' | 'high'
    shadows: true,
    particles: true,
    cameraShake: true,
    masterVolume: 0.75,
    engineVolume: 0.8,
    sfxVolume: 0.85,
    musicVolume: 0.45,
    showMinimap: true,
    showMobileControls: false,
  },

  // Actions
  setLoading: (progress, message) =>
    set({ loadingProgress: progress, loadingMessage: message || 'Loading assets...' }),

  finishLoading: () => set({ screen: 'menu', loadingProgress: 100 }),

  setScreen: (screen) =>
    set((state) => ({
      previousScreen: state.screen,
      screen,
    })),

  startGame: (mode) => {
    const activeMode = mode || get().gameMode;
    resetTelemetry(activeMode);
    set((state) => ({
      gameMode: activeMode,
      screen: 'playing',
      hasActiveSession: true,
      runId: state.runId + 1,
      lastRunResult: null,
    }));
  },

  resumeGame: () => {
    if (get().hasActiveSession) {
      set({ screen: 'playing' });
    }
  },

  pauseGame: () => {
    if (get().screen === 'playing') {
      set({ screen: 'paused' });
    }
  },

  restartGame: () => {
    const activeMode = get().gameMode;
    resetTelemetry(activeMode);
    set((state) => ({
      screen: 'playing',
      hasActiveSession: true,
      runId: state.runId + 1,
      lastRunResult: null,
    }));
  },

  quitToMenu: () => {
    set({ screen: 'menu', hasActiveSession: false });
  },

  triggerVehicleReset: () => set((state) => ({ resetSignal: state.resetSignal + 1 })),

  cycleCamera: () => set((state) => ({ cameraMode: (state.cameraMode + 1) % 3 })),

  setGameMode: (gameMode) => set({ gameMode }),

  selectCar: (carId) => set({ selectedCarId: carId }),

  updateCustomization: (carId, patch) =>
    set((state) => ({
      customizations: {
        ...state.customizations,
        [carId]: {
          ...state.customizations[carId],
          ...patch,
        },
      },
    })),

  upgradeCarPart: (carId, part, cost) => {
    const { playerStats, customizations } = get();
    const current = customizations[carId]?.[part] || 1;
    if (current >= 3 || playerStats.credits < cost) return false;
    set({
      playerStats: {
        ...playerStats,
        credits: playerStats.credits - cost,
      },
      customizations: {
        ...customizations,
        [carId]: {
          ...customizations[carId],
          [part]: current + 1,
        },
      },
    });
    return true;
  },

  updateSettings: (patch) =>
    set((state) => ({
      settings: { ...state.settings, ...patch },
    })),

  completeRun: (result) => {
    const { gameMode, playerStats } = get();
    const prevBest = playerStats.highScores[gameMode] || 0;
    const earnedCredits = Math.max(250, Math.round(result.score * 0.15));
    const newStats = {
      ...playerStats,
      credits: playerStats.credits + earnedCredits,
      highScores: {
        ...playerStats.highScores,
        [gameMode]: Math.max(prevBest, Math.round(result.score)),
      },
      bestDistance: Math.max(playerStats.bestDistance, Math.round(result.distanceMeters)),
      totalDistanceKm: +(playerStats.totalDistanceKm + result.distanceMeters / 1000).toFixed(2),
    };
    set({
      playerStats: newStats,
      lastRunResult: { ...result, earnedCredits, isNewBest: result.score > prevBest },
      screen: result.victory ? 'results' : 'gameover',
      hasActiveSession: false,
    });
  },

  hydrateStats: (remoteStats) => {
    if (!remoteStats) return;
    set((state) => ({
      playerStats: { ...state.playerStats, ...remoteStats },
    }));
  },
}));
