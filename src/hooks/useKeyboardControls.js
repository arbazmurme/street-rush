import { useEffect } from 'react';
import { inputState } from '../store/telemetry';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';

export function useKeyboardControls() {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const code = e.code;
      const store = useGameStore.getState();

      // Prevent browser scrolling on Space / Arrows during gameplay
      if (
        store.screen === 'playing' &&
        ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)
      ) {
        e.preventDefault();
      }

      if (code === 'KeyW' || code === 'ArrowUp') inputState.forward = true;
      if (code === 'KeyS' || code === 'ArrowDown') inputState.backward = true;
      if (code === 'KeyA' || code === 'ArrowLeft') inputState.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') inputState.right = true;
      if (code === 'Space') inputState.handbrake = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') inputState.nitro = true;

      if (!e.repeat) {
        if (code === 'KeyC' && store.screen === 'playing') {
          store.cycleCamera();
          audioService.playUiClick();
        }
        if (code === 'KeyR' && store.screen === 'playing') {
          store.triggerVehicleReset();
          audioService.playUiClick();
        }
        if (code === 'Escape') {
          if (store.screen === 'playing') {
            store.pauseGame();
            audioService.playUiClick();
          } else if (store.screen === 'paused') {
            store.resumeGame();
            audioService.playUiClick();
          }
        }
      }
    };

    const handleKeyUp = (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') inputState.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') inputState.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') inputState.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') inputState.right = false;
      if (code === 'Space') inputState.handbrake = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') inputState.nitro = false;
    };

    const handleBlur = () => {
      inputState.forward = false;
      inputState.backward = false;
      inputState.left = false;
      inputState.right = false;
      inputState.handbrake = false;
      inputState.nitro = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);
}
