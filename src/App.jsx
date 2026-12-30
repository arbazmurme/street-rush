import React, { Suspense, lazy, useEffect } from 'react';
import { GameCanvas } from './game/scenes/GameCanvas';
import { LoadingScreen } from './components/LoadingScreen';
import { MainMenu } from './ui/MainMenu';
import { RacingHUD } from './ui/RacingHUD';
import { useGameStore } from './store/useGameStore';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { fetchPlayerProfile } from './services/apiClient';

const CarSelection = lazy(() => import('./ui/CarSelection').then((m) => ({ default: m.CarSelection })));
const Garage = lazy(() => import('./ui/Garage').then((m) => ({ default: m.Garage })));
const SettingsScreen = lazy(() => import('./ui/SettingsScreen').then((m) => ({ default: m.SettingsScreen })));
const ControlsModal = lazy(() => import('./ui/ControlsModal').then((m) => ({ default: m.ControlsModal })));
const PauseScreen = lazy(() => import('./ui/PauseScreen').then((m) => ({ default: m.PauseScreen })));
const ResultsScreen = lazy(() => import('./ui/ResultsScreen').then((m) => ({ default: m.ResultsScreen })));

export function App() {
  const screen = useGameStore((s) => s.screen);
  const hydrateStats = useGameStore((s) => s.hydrateStats);

  useKeyboardControls();

  useEffect(() => {
    fetchPlayerProfile().then((stats) => {
      if (stats && !stats.offline) hydrateStats(stats);
    });
  }, [hydrateStats]);

  return (
    <div className="relative w-full h-full bg-[#09090b] overflow-hidden">
      <GameCanvas />

      {screen === 'loading' && <LoadingScreen />}
      {screen === 'menu' && <MainMenu />}

      <Suspense fallback={null}>
        {screen === 'carSelect' && <CarSelection />}
        {screen === 'garage' && <Garage />}
        {screen === 'settings' && <SettingsScreen />}
        {screen === 'controls' && <ControlsModal />}
        {screen === 'playing' && <RacingHUD />}
        {screen === 'paused' && (
          <>
            <RacingHUD />
            <PauseScreen />
          </>
        )}
        {(screen === 'results' || screen === 'gameover') && <ResultsScreen />}
      </Suspense>
    </div>
  );
}

export default App;
