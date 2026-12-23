/**
 * Procedural Web Audio Engine for TOSLIM RACING 3D
 * Zero external audio files (100% synthesis, zero 404s, instant response)
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isMusicEnabled: boolean = true;

  // Engine audio nodes
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineOsc3: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;

  // Skid audio nodes
  private skidNode: AudioBufferSourceNode | null = null;
  private skidGain: GainNode | null = null;
  private skidBuffer: AudioBuffer | null = null;

  // Nitro audio nodes
  private nitroGain: GainNode | null = null;
  private nitroNoiseNode: AudioBufferSourceNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // Music loop state
  private musicInterval: number | null = null;
  private musicStep: number = 0;
  private masterGain: GainNode | null = null;

  constructor() {
    // AudioContext will be initialized on first user interaction (touch/click/key)
  }

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.createNoiseBuffers();
      this.setupEngineSynth();
      this.setupSkidSynth();
      this.setupNitroSynth();
      this.startMusicLoop();
    } catch {
      // Audio not supported or blocked
    }
  }

  private createNoiseBuffers() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 2; // 2 seconds looping noise
    this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Skid noise buffer (colored for rubber friction)
    this.skidBuffer = this.ctx.createBuffer(1, length, sampleRate);
    const skidData = this.skidBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      skidData[i] = (last + (0.05 * white)) / 1.05;
      last = skidData[i];
    }
  }

  private setupEngineSynth() {
    if (!this.ctx || !this.masterGain) return;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 450;

    // Multi-cylinder harmonic oscillators
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.value = 55;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.value = 110;

    this.engineOsc3 = this.ctx.createOscillator();
    this.engineOsc3.type = 'sine';
    this.engineOsc3.frequency.value = 27.5;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(this.engineFilter);
    this.engineOsc3.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineOsc3.start();
  }

  private setupSkidSynth() {
    if (!this.ctx || !this.masterGain || !this.skidBuffer) return;

    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.value = 0;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 3.0;

    this.skidNode = this.ctx.createBufferSource();
    this.skidNode.buffer = this.skidBuffer;
    this.skidNode.loop = true;

    this.skidNode.connect(filter);
    filter.connect(this.skidGain);
    this.skidGain.connect(this.masterGain);
    this.skidNode.start();
  }

  private setupNitroSynth() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.value = 0;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 850;
    filter.Q.value = 1.8;

    this.nitroNoiseNode = this.ctx.createBufferSource();
    this.nitroNoiseNode.buffer = this.noiseBuffer;
    this.nitroNoiseNode.loop = true;

    this.nitroNoiseNode.connect(filter);
    filter.connect(this.nitroGain);
    this.nitroGain.connect(this.masterGain);
    this.nitroNoiseNode.start();
  }

  public updateEngineSound(rpm: number, speed: number, throttle: boolean, nitro: boolean, drift: boolean) {
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;

    // Base pitch from RPM (800 - 8500 rpm -> 45Hz - 360Hz)
    const baseFreq = 42 + (rpm / 8500) * 220;
    if (this.engineOsc1) {
      this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
    }
    if (this.engineOsc2) {
      this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.05);
    }
    if (this.engineOsc3) {
      this.engineOsc3.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);
    }

    // Engine timbre filter
    if (this.engineFilter) {
      const filterFreq = 350 + (rpm / 8500) * 1600 + (throttle ? 400 : 0);
      this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.06);
    }

    // Engine volume
    if (this.engineGain) {
      const targetGain = Math.min(0.35, 0.12 + (rpm / 8500) * 0.18 + (throttle ? 0.08 : 0));
      this.engineGain.gain.setTargetAtTime(targetGain, now, 0.05);
    }

    // Skid screech
    if (this.skidGain) {
      const skidTarget = drift && speed > 50 ? Math.min(0.38, (speed / 180) * 0.35) : 0;
      this.skidGain.gain.setTargetAtTime(skidTarget, now, 0.08);
    }

    // Nitro jet roar
    if (this.nitroGain) {
      const nitroTarget = nitro ? 0.35 : 0;
      this.nitroGain.gain.setTargetAtTime(nitroTarget, now, 0.06);
    }
  }

  public playCollisionSound(intensity: number = 1.0) {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      // Low punch thump
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

      gain.gain.setValueAtTime(Math.min(0.7, 0.3 * intensity), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);

      // Metal clack burst
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1600;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.25 * intensity, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.22);
      }
    } catch {}
  }

  public playCoinSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.07); // E6

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {}
  }

  public playBoostSound() {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch {}
  }

  public playHorn() {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.value = 440; // A4
      osc2.frequency.value = 554.37; // C#5

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.setValueAtTime(0.22, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.42);
      osc2.stop(now + 0.42);
    } catch {}
  }

  public playVictoryFanfare() {
    if (!this.ctx || this.isMuted) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const noteStart = now + idx * 0.12;
        gain.gain.setValueAtTime(0.25, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(noteStart);
        osc.stop(noteStart + 0.42);
      });
    } catch {}
  }

  private startMusicLoop() {
    if (this.musicInterval) return;

    // Driving Synthwave 128 BPM Bass Arpeggio
    // Notes: Am - F - C - G
    const bassline = [
      110, 110, 130.81, 110,  110, 110, 146.83, 130.81, // A2, C3, D3
      87.31, 87.31, 110, 87.31, 87.31, 87.31, 130.81, 110, // F2
      130.81, 130.81, 164.81, 130.81, 130.81, 130.81, 196, 164.81, // C3
      98, 98, 123.47, 98, 98, 98, 146.83, 123.47 // G2
    ];

    const stepTimeMs = (60 / 128 / 4) * 1000; // 16th notes ~ 117ms

    this.musicInterval = window.setInterval(() => {
      if (!this.ctx || this.isMuted || !this.isMusicEnabled || this.ctx.state === 'suspended') return;
      try {
        const now = this.ctx.currentTime;
        const noteFreq = bassline[this.musicStep % bassline.length];

        // Bass synth note
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.value = noteFreq;

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(200, now + 0.1);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now);
        osc.stop(now + 0.13);

        // Hi-hat noise on off-beats
        if (this.musicStep % 2 === 1 && this.noiseBuffer) {
          const hat = this.ctx.createBufferSource();
          hat.buffer = this.noiseBuffer;
          const hatFilter = this.ctx.createBiquadFilter();
          hatFilter.type = 'highpass';
          hatFilter.frequency.value = 7000;

          const hatGain = this.ctx.createGain();
          hatGain.gain.setValueAtTime(0.025, now);
          hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

          hat.connect(hatFilter);
          hatFilter.connect(hatGain);
          hatGain.connect(this.masterGain!);
          hat.start(now);
          hat.stop(now + 0.05);
        }

        // Kick drum on beats 0, 4, 8, 12
        if (this.musicStep % 4 === 0) {
          const kick = this.ctx.createOscillator();
          const kickGain = this.ctx.createGain();
          kick.frequency.setValueAtTime(130, now);
          kick.frequency.exponentialRampToValueAtTime(35, now + 0.09);

          kickGain.gain.setValueAtTime(0.12, now);
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

          kick.connect(kickGain);
          kickGain.connect(this.masterGain!);
          kick.start(now);
          kick.stop(now + 0.13);
        }

        this.musicStep++;
      } catch {}
    }, stepTimeMs);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.05);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public stopAll() {
    if (this.engineGain && this.ctx) {
      this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    if (this.skidGain && this.ctx) {
      this.skidGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    if (this.nitroGain && this.ctx) {
      this.nitroGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }
}

export const soundEngine = new SoundEngine();
