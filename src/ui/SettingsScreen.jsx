import React from 'react';
import { ArrowLeft, Sliders, Volume2 } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { audioService } from '../services/audioService';

function ToggleRow({ label, description, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-none">
      <div>
        <div className="text-sm font-medium text-white">{label}</div>
        {description && <div className="text-xs text-zinc-400">{description}</div>}
      </div>
      <button
        onClick={() => {
          audioService.playUiClick();
          onChange(!value);
        }}
        className={`w-12 h-6 rounded-full transition relative ${value ? 'bg-orange-500' : 'bg-zinc-700'}`}
      >
        <span
          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
            value ? 'left-7' : 'left-1'
          }`}
        />
      </button>
    </div>
  );
}

function SliderRow({ label, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-zinc-300 font-medium">{label}</span>
        <span className="font-display font-bold text-orange-400">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-orange-500 cursor-pointer"
      />
    </div>
  );
}

export function SettingsScreen() {
  const settings = useGameStore((s) => s.settings);
  const previousScreen = useGameStore((s) => s.previousScreen);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const setScreen = useGameStore((s) => s.setScreen);

  const handleAudioChange = (patch) => {
    updateSettings(patch);
    audioService.setVolumes({ ...settings, ...patch });
  };

  const backTarget = previousScreen === 'paused' ? 'paused' : 'menu';

  return (
    <div className="fixed inset-0 z-30 bg-zinc-950/85 backdrop-blur-xl flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-zinc-900/95 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-orange-500" /> GAME SETTINGS
          </h2>
          <button
            onClick={() => {
              audioService.playUiClick();
              setScreen(backTarget);
            }}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-display font-semibold text-white flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4 text-orange-400" /> BACK
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Graphics & Gameplay */}
          <div className="space-y-4">
            <div className="text-xs font-display font-bold tracking-widest text-orange-400">
              GRAPHICS & HUD
            </div>

            <div>
              <div className="text-xs text-zinc-400 mb-2">RENDER QUALITY</div>
              <div className="grid grid-cols-3 gap-2">
                {['low', 'medium', 'high'].map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      audioService.playUiClick();
                      updateSettings({ graphicsQuality: q });
                    }}
                    className={`py-2 rounded-xl font-display text-xs font-bold uppercase border transition ${
                      settings.graphicsQuality === q
                        ? 'bg-orange-500 text-zinc-950 border-orange-500'
                        : 'bg-zinc-800 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <ToggleRow
              label="Dynamic Shadows"
              description="Real-time directional vehicle & world shadows"
              value={settings.shadows}
              onChange={(shadows) => updateSettings({ shadows })}
            />
            <ToggleRow
              label="Tire Smoke & Nitro FX"
              description="Particle effects during drifting and boost"
              value={settings.particles}
              onChange={(particles) => updateSettings({ particles })}
            />
            <ToggleRow
              label="Collision Camera Shake"
              description="Impact feedback on crashes"
              value={settings.cameraShake}
              onChange={(cameraShake) => updateSettings({ cameraShake })}
            />
            <ToggleRow
              label="Show Minimap"
              description="Live traffic radar on HUD"
              value={settings.showMinimap}
              onChange={(showMinimap) => updateSettings({ showMinimap })}
            />
            <ToggleRow
              label="On-Screen Touch Controls"
              description="Force mobile touch buttons on desktop"
              value={settings.showMobileControls}
              onChange={(showMobileControls) => updateSettings({ showMobileControls })}
            />
          </div>

          {/* Audio */}
          <div className="space-y-4">
            <div className="text-xs font-display font-bold tracking-widest text-orange-400 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> AUDIO MIXER
            </div>

            <SliderRow
              label="Master Volume"
              value={settings.masterVolume}
              onChange={(masterVolume) => handleAudioChange({ masterVolume })}
            />
            <SliderRow
              label="Engine & Exhaust"
              value={settings.engineVolume}
              onChange={(engineVolume) => handleAudioChange({ engineVolume })}
            />
            <SliderRow
              label="Tires, Nitro & SFX"
              value={settings.sfxVolume}
              onChange={(sfxVolume) => handleAudioChange({ sfxVolume })}
            />
            <SliderRow
              label="Synthwave Music"
              value={settings.musicVolume}
              onChange={(musicVolume) => handleAudioChange({ musicVolume })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
