/**
 * Pure on-demand Web Audio API foley engine — zero background drone or ambient hum.
 * Generates realistic cotton-paper page-flip rustles, leather cover flips,
 * rubber-stamp thumps, vinyl sticker ticks, and fountain-pen nib scratches.
 */
class FoleySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private userMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);

      // High-resolution pink-ish filtered noise buffer shaped specifically for paper foley
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.1);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + white * 0.032;
        b1 = 0.982 * b1 + white * 0.038;
        b2 = 0.945 * b2 + white * 0.056;
        data[i] = (b0 + b1 + b2 + white * 0.14) * 0.52;
      }
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /** Unlock page-flip sound effects on the user's first gesture unless explicitly muted */
  public async unlockOnGesture(): Promise<boolean> {
    if (this.userMuted) return false;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    this.enabled = true;
    this.masterGain.gain.value = 0.72;
    return true;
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
    this.userMuted = !this.enabled;
    this.masterGain.gain.value = this.enabled ? 0.72 : 0;

    if (this.enabled) {
      this.playPageTurn(1);
    }
    return this.enabled;
  }

  /** Realistic physical cotton-paper page flip: thumb flick, bowed curl rustle, and soft land */
  public playPageTurn(direction = 1): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // 1. Thumb lifting paper corner
    const flick = ctx.createBufferSource();
    flick.buffer = this.noiseBuffer;
    const flickHp = ctx.createBiquadFilter();
    flickHp.type = 'highpass';
    flickHp.frequency.setValueAtTime(direction >= 0 ? 1900 : 1500, now);
    const flickGain = ctx.createGain();
    flickGain.gain.setValueAtTime(0.0001, now);
    flickGain.gain.linearRampToValueAtTime(0.18, now + 0.018);
    flickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    flick.connect(flickHp);
    flickHp.connect(flickGain);
    flickGain.connect(this.masterGain);
    flick.start(now, Math.random() * 0.25, 0.12);

    // 2. Main curved heavy-stock paper arc sweep timed to the 3D bent leaf flip
    const sweep = ctx.createBufferSource();
    sweep.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.15;
    bp.frequency.setValueAtTime(direction >= 0 ? 860 : 2500, now + 0.025);
    bp.frequency.exponentialRampToValueAtTime(direction >= 0 ? 3200 : 900, now + 0.28);
    bp.frequency.exponentialRampToValueAtTime(1180, now + 0.64);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now + 0.02);
    nGain.gain.linearRampToValueAtTime(0.36, now + 0.16);
    nGain.gain.linearRampToValueAtTime(0.24, now + 0.36);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

    sweep.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    sweep.start(now + 0.02, Math.random() * 0.15, 0.7);

    // 3. Soft papery brush settle as the curved sheet lands flat
    const settleNoise = ctx.createBufferSource();
    settleNoise.buffer = this.noiseBuffer;
    const settleLp = ctx.createBiquadFilter();
    settleLp.type = 'lowpass';
    settleLp.frequency.setValueAtTime(640, now + 0.52);
    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.0001, now + 0.52);
    settleGain.gain.linearRampToValueAtTime(0.14, now + 0.545);
    settleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    settleNoise.connect(settleLp);
    settleLp.connect(settleGain);
    settleGain.connect(this.masterGain);
    settleNoise.start(now + 0.52, Math.random() * 0.3, 0.2);

    // 4. Gentle muted spine thud at landing
    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(115, now + 0.54);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.64);
    tGain.gain.setValueAtTime(0.0001, now + 0.54);
    tGain.gain.linearRampToValueAtTime(0.08, now + 0.555);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.67);
    thud.connect(tGain);
    tGain.connect(this.masterGain);
    thud.start(now + 0.54);
    thud.stop(now + 0.68);
  }

  /** Heavier rustle + leather cover thump when opening or closing the book */
  public playCoverFlip(opening = true): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    this.playPageTurn(opening ? 1 : -1);

    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const g = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(opening ? 96 : 132, now + 0.12);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.34);
    g.gain.setValueAtTime(0.0001, now + 0.12);
    g.gain.linearRampToValueAtTime(0.14, now + 0.135);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    thud.connect(g);
    g.connect(this.masterGain);
    thud.start(now + 0.12);
    thud.stop(now + 0.38);
  }

  /** Tactile rubber-stamp ink thump */
  public playStampThump(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(56, now + 0.085);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Light vinyl sticker peel/press tick */
  public playStickerTick(drop = false): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(drop ? 320 : 580, now);
    osc.frequency.exponentialRampToValueAtTime(drop ? 175 : 820, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Soft subtle fountain-pen scratch during signature replay */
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
    bp.Q.value = 3.4;
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.linearRampToValueAtTime(3200, now + 0.55);
    bp.frequency.linearRampToValueAtTime(2150, now + 1.3);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.08);
    g.gain.linearRampToValueAtTime(0.02, now + 0.6);
    g.gain.linearRampToValueAtTime(0.034, now + 1.1);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.95);
  }

  /** Quiet soft paper-tap click for buttons and links */
  public playClick(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Quiet crisp paper-tab tick for filter/mode switches */
  public playFilterSwitch(): void {
    this.playStickerTick(false);
  }

  /** No-op stubs kept strictly for unused legacy component compatibility */
  public setScrollRatio(_ratio: number): void {}
  public playHover(): void {}
  public playTransition(_direction = 1): void {
    this.playPageTurn(_direction);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.enabled = false;
  }
}

export const soundEngine = new FoleySoundEngine();
