/**
 * Procedural Web Audio API synthesizer for ambient harmonic soundscape,
 * tactile hover plucks, clicks, pulse sub-drops, and cinematic section transitions.
 */
class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private lfoOsc: OscillatorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private frequencyBins: Uint8Array<ArrayBuffer> | null = null;
  private enabled = false;
  private pulseEnergy = 0;
  private hoverStep = 0;

  // D minor pentatonic frequencies for musical, non-fatiguing UI ticks
  private readonly pentatonic = [587.33, 659.25, 698.46, 880.0, 987.77, 1174.66];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.frequencyBins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.droneFilter = this.ctx.createBiquadFilter();
      this.droneFilter.type = 'lowpass';
      this.droneFilter.frequency.value = 250;
      this.droneFilter.Q.value = 1.6;

      this.droneFilter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Subtle pink-ish filtered noise buffer for silky page/section transition whooshes
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.9);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.08) * 0.5;
      }

      // Warm D-minor-9 ambient harmonic bed
      const baseFreqs = [73.42, 110.0, 146.83, 220.0, 261.63];
      const types: OscillatorType[] = ['sine', 'triangle', 'sine', 'sine', 'sine'];
      baseFreqs.forEach((freq, idx) => {
        if (!this.ctx || !this.droneFilter) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = types[idx];
        osc.frequency.value = freq;
        osc.detune.value = (idx % 2 === 0 ? -1 : 1) * (idx * 2.2);
        oscGain.gain.value = idx === 0 ? 0.13 : idx === 4 ? 0.025 : 0.05;
        osc.connect(oscGain);
        oscGain.connect(this.droneFilter);
        osc.start();
        this.droneOscs.push(osc);
      });

      this.lfoOsc = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      this.lfoOsc.type = 'sine';
      this.lfoOsc.frequency.value = 0.085;
      lfoGain.gain.value = 88;
      this.lfoOsc.connect(lfoGain);
      lfoGain.connect(this.droneFilter.frequency);
      this.lfoOsc.start();
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public async toggle(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    this.enabled = !this.enabled;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.enabled ? 0.25 : 0.0, now + 0.42);

    if (this.enabled) {
      this.playTransition(1);
    }
    return this.enabled;
  }

  public setScrollRatio(ratio: number): void {
    if (!this.ctx || !this.droneFilter || !this.enabled) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    // Open filter as the 3D sculpture explodes mid-page
    const bell = Math.sin(clamped * Math.PI);
    const targetCutoff = 220 + clamped * 320 + bell * 280;
    this.droneFilter.frequency.setTargetAtTime(targetCutoff, this.ctx.currentTime, 0.16);
  }

  public playHover(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const freq = this.pentatonic[this.hoverStep % this.pentatonic.length];
    this.hoverStep += 1;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playClick(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Crisp transient click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.095);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);

    // Subtle high harmonic confirmation
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(880, now);
    pingGain.gain.setValueAtTime(0.0001, now);
    pingGain.gain.linearRampToValueAtTime(0.035, now + 0.008);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    ping.connect(pingGain);
    pingGain.connect(this.masterGain);
    ping.start(now);
    ping.stop(now + 0.2);

    this.pulseEnergy = Math.min(1, this.pulseEnergy + 0.42);
  }

  public playFilterSwitch(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const notes = [587.33, 880.0];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.16);
    });
    this.pulseEnergy = Math.min(1, this.pulseEnergy + 0.3);
  }

  public playTransition(direction = 1): void {
    this.pulseEnergy = Math.min(1, this.pulseEnergy + 0.55);
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Airy band-pass whoosh sweep
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.9;
      const startFreq = direction >= 0 ? 220 : 1200;
      const endFreq = direction >= 0 ? 1150 : 240;
      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(endFreq, now + 0.36);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.11, now + 0.09);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.46);
    }

    // Soft glass fifth shimmer
    const root = direction >= 0 ? 293.66 : 220.0;
    [root, root * 1.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      gain.gain.setValueAtTime(0.0001, now + i * 0.04);
      gain.gain.linearRampToValueAtTime(0.055, now + i * 0.04 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.58);
    });
  }

  public playPulse(strength = 1): void {
    this.pulseEnergy = Math.min(1, this.pulseEnergy + strength * 0.9);
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(146.83, now);
    sub.frequency.exponentialRampToValueAtTime(49, now + 0.68);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.28 * strength, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.78);

    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(440, now);
    bell.frequency.exponentialRampToValueAtTime(436, now + 0.88);

    bellGain.gain.setValueAtTime(0.0001, now);
    bellGain.gain.linearRampToValueAtTime(0.072 * strength, now + 0.015);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

    bell.connect(bellGain);
    bellGain.connect(this.masterGain);
    bell.start(now);
    bell.stop(now + 0.95);
  }

  public playHeroBlast(strength = 1): void {
    this.pulseEnergy = Math.min(1, this.pulseEnergy + strength);
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    // Deep cinematic sub impact
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(680, now);
    subFilter.frequency.exponentialRampToValueAtTime(90, now + 0.45);
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.5);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.24 * strength, now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    sub.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.6);

    // Explosive noise burst
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.85;
      bp.frequency.setValueAtTime(1800, now);
      bp.frequency.exponentialRampToValueAtTime(220, now + 0.38);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.22 * strength, now + 0.008);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.46);
    }
  }

  public playHeroZap(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920 + Math.random() * 480, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Realistic filtered-noise cotton paper page-turn rustle */
  public playPageTurn(direction = 1): void {
    this.pulseEnergy = Math.min(1, this.pulseEnergy + 0.35);
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(direction >= 0 ? 1150 : 2100, now);
    bp.frequency.exponentialRampToValueAtTime(direction >= 0 ? 2900 : 980, now + 0.16);
    bp.frequency.exponentialRampToValueAtTime(1400, now + 0.34);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.18, now + 0.06);
    nGain.gain.linearRampToValueAtTime(0.11, now + 0.18);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.38);
  }

  /** Warm low thud + rustle when opening or closing the stitched leather cover */
  public playCoverFlip(opening = true): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    this.playPageTurn(opening ? 1 : -1);

    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const g = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(opening ? 110 : 145, now + 0.12);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.32);
    g.gain.setValueAtTime(0.0001, now + 0.12);
    g.gain.linearRampToValueAtTime(0.16, now + 0.135);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    thud.connect(g);
    g.connect(this.masterGain);
    thud.start(now + 0.12);
    thud.stop(now + 0.36);
  }

  /** Muffled rubber-stamp ink thump onto cream paper */
  public playStampThump(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.085);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Delicate peel/place vinyl sticker tick */
  public playStickerTick(drop = false): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(drop ? 340 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(drop ? 190 : 880, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Soft filtered fountain-pen nib gliding across cotton parchment */
  public playPenScratch(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.linearRampToValueAtTime(3200, now + 0.6);
    bp.frequency.linearRampToValueAtTime(2100, now + 1.4);
    bp.frequency.linearRampToValueAtTime(2800, now + 1.9);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.042, now + 0.08);
    g.gain.linearRampToValueAtTime(0.025, now + 0.55);
    g.gain.linearRampToValueAtTime(0.045, now + 1.15);
    g.gain.linearRampToValueAtTime(0.032, now + 1.75);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 2.15);
  }

  public sampleEnergy(deltaSec: number): number {
    this.pulseEnergy = Math.max(0, this.pulseEnergy - deltaSec * 1.4);
    if (!this.enabled || !this.analyser || !this.frequencyBins) {
      return this.pulseEnergy;
    }
    this.analyser.getByteFrequencyData(this.frequencyBins);
    let sum = 0;
    const count = Math.min(12, this.frequencyBins.length);
    for (let i = 0; i < count; i++) {
      sum += this.frequencyBins[i];
    }
    const audioLevel = sum / (count * 255);
    return Math.min(1, Math.max(this.pulseEnergy, audioLevel * 1.35));
  }

  public dispose(): void {
    this.droneOscs.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // ignore stopped oscillator
      }
    });
    this.droneOscs = [];
    try {
      this.lfoOsc?.stop();
    } catch {
      // ignore
    }
    this.lfoOsc = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.enabled = false;
  }
}

export const soundEngine = new ProceduralSoundEngine();
