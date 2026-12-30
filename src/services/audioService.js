import { Howler } from 'howler';

/**
 * Procedural + Howler-integrated Audio Engine for STREET RUSH.
 * Generates realistic RPM-reactive engine harmonics, gear-shift blowoff,
 * tire screech, nitro boost, collision impact, and synthwave menu pulse
 * without relying on external audio files that may fail to load.
 */
class AudioService {
  constructor() {
    this.ctx = null;
    this.initialized = false;
    this.masterGain = null;
    this.engineGain = null;
    this.sfxGain = null;
    this.musicGain = null;

    // Engine oscillators
    this.oscLow = null;
    this.oscMid = null;
    this.oscHigh = null;
    this.engineFilter = null;

    // Tire screech noise
    this.screechGain = null;
    this.screechFilter = null;

    // Nitro whoosh
    this.nitroGain = null;
    this.nitroFilter = null;

    // Music loop
    this.musicInterval = null;
    this.musicStep = 0;

    this.volumes = {
      master: 0.75,
      engine: 0.8,
      sfx: 0.85,
      music: 0.45,
    };

    this.engineRunning = false;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    Howler.volume(this.volumes.master);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volumes.master;
    this.masterGain.connect(this.ctx.destination);

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.volumes.sfx;
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.volumes.music;
    this.musicGain.connect(this.masterGain);

    this._setupEngineNodes();
    this._setupContinuousSfxNodes();
    this.initialized = true;
  }

  _setupEngineNodes() {
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 320;
    this.engineFilter.Q.value = 2.2;
    this.engineFilter.connect(this.engineGain);

    this.oscLow = this.ctx.createOscillator();
    this.oscLow.type = 'sawtooth';
    this.oscLow.frequency.value = 48;

    this.oscMid = this.ctx.createOscillator();
    this.oscMid.type = 'triangle';
    this.oscMid.frequency.value = 96;

    this.oscHigh = this.ctx.createOscillator();
    this.oscHigh.type = 'sawtooth';
    this.oscHigh.frequency.value = 144;

    const gLow = this.ctx.createGain();
    gLow.gain.value = 0.55;
    const gMid = this.ctx.createGain();
    gMid.gain.value = 0.3;
    const gHigh = this.ctx.createGain();
    gHigh.gain.value = 0.15;

    this.oscLow.connect(gLow).connect(this.engineFilter);
    this.oscMid.connect(gMid).connect(this.engineFilter);
    this.oscHigh.connect(gHigh).connect(this.engineFilter);

    this.oscLow.start();
    this.oscMid.start();
    this.oscHigh.start();
  }

  _createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _setupContinuousSfxNodes() {
    const noiseBuffer = this._createNoiseBuffer();

    // Tire Screech
    const screechSource = this.ctx.createBufferSource();
    screechSource.buffer = noiseBuffer;
    screechSource.loop = true;

    this.screechFilter = this.ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1450;
    this.screechFilter.Q.value = 6.0;

    this.screechGain = this.ctx.createGain();
    this.screechGain.gain.value = 0;

    screechSource.connect(this.screechFilter).connect(this.screechGain).connect(this.sfxGain);
    screechSource.start();

    // Nitro Jet Whoosh
    const nitroSource = this.ctx.createBufferSource();
    nitroSource.buffer = noiseBuffer;
    nitroSource.loop = true;

    this.nitroFilter = this.ctx.createBiquadFilter();
    this.nitroFilter.type = 'bandpass';
    this.nitroFilter.frequency.value = 650;
    this.nitroFilter.Q.value = 1.4;

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.value = 0;

    nitroSource.connect(this.nitroFilter).connect(this.nitroGain).connect(this.sfxGain);
    nitroSource.start();
  }

  setVolumes({ masterVolume, engineVolume, sfxVolume, musicVolume }) {
    if (masterVolume !== undefined) this.volumes.master = masterVolume;
    if (engineVolume !== undefined) this.volumes.engine = engineVolume;
    if (sfxVolume !== undefined) this.volumes.sfx = sfxVolume;
    if (musicVolume !== undefined) this.volumes.music = musicVolume;

    Howler.volume(this.volumes.master);
    if (!this.initialized) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volumes.master, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, now, 0.05);
    this.musicGain.gain.setTargetAtTime(this.volumes.music, now, 0.05);
  }

  startEngine() {
    this.init();
    if (!this.initialized) return;
    this.engineRunning = true;
    this.engineGain.gain.setTargetAtTime(0.18 * this.volumes.engine, this.ctx.currentTime, 0.1);
  }

  stopEngine() {
    this.engineRunning = false;
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    this.engineGain.gain.setTargetAtTime(0, now, 0.1);
    this.screechGain.gain.setTargetAtTime(0, now, 0.05);
    this.nitroGain.gain.setTargetAtTime(0, now, 0.05);
  }

  updateTelemetry({ rpm, maxRpm, throttle, isDrifting, isNitroActive, speedKmh }) {
    if (!this.initialized || !this.engineRunning) return;
    const now = this.ctx.currentTime;

    const rpmRatio = Math.max(0.1, Math.min(1.05, rpm / (maxRpm || 8500)));
    const baseFreq = 36 + rpmRatio * 145;

    this.oscLow.frequency.setTargetAtTime(baseFreq, now, 0.03);
    this.oscMid.frequency.setTargetAtTime(baseFreq * 2.01, now, 0.03);
    this.oscHigh.frequency.setTargetAtTime(baseFreq * 3.02, now, 0.03);

    const filterCutoff = 220 + rpmRatio * 1400 + (throttle > 0.2 ? 450 : 0);
    this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.04);

    const targetEngineGain = (0.12 + throttle * 0.1 + rpmRatio * 0.08) * this.volumes.engine;
    this.engineGain.gain.setTargetAtTime(targetEngineGain, now, 0.05);

    // Tire screech
    const screechTarget = isDrifting && speedKmh > 25 ? Math.min(0.22, (speedKmh / 160) * 0.22) : 0;
    this.screechGain.gain.setTargetAtTime(screechTarget, now, 0.05);

    // Nitro whoosh
    const nitroTarget = isNitroActive ? 0.24 : 0;
    this.nitroGain.gain.setTargetAtTime(nitroTarget, now, 0.06);
  }

  playGearShift() {
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.11);
    gain.gain.setValueAtTime(0.12 * this.volumes.sfx, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playCollision(intensity = 0.7) {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);

    const vol = Math.min(0.6, 0.2 + intensity * 0.35);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  playUiClick() {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.05);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playCheckpoint() {
    this.init();
    if (!this.initialized) return;
    const now = this.ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.16, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.18);
      osc.connect(gain).connect(this.sfxGain);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.2);
    });
  }

  startMusic() {
    this.init();
    if (!this.initialized || this.musicInterval) return;

    // Dark synthwave bassline pulse (A minor / F / G / E)
    const bassNotes = [55, 55, 55, 55, 43.65, 43.65, 49, 41.2];
    this.musicInterval = setInterval(() => {
      if (!this.initialized || this.volumes.music <= 0.01) return;
      const now = this.ctx.currentTime;
      const freq = bassNotes[this.musicStep % bassNotes.length];
      this.musicStep++;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, now);
      filter.frequency.exponentialRampToValueAtTime(110, now + 0.22);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(filter).connect(gain).connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.25);
    }, 260);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const audioService = new AudioService();
