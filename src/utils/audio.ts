/**
 * Procedural Web Audio engine for CHRONOVA
 * Generates delicate, authentic mechanical horological sounds:
 * - Escapement pallet click (quiet mechanical tick/tock)
 * - Crown winding detent click
 * - Soft atelier interaction chime
 */

class HorologyAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true; // Quiet by default, respects luxury restraint
  private tickInterval: number | null = null;

  constructor() {
    // Initialized lazily on first user interaction to comply with browser autoplay policies
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.initContext();
    this.isMuted = !this.isMuted;
    if (!this.isMuted) {
      this.playChime();
    }
    return !this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Delicate escapement tick (jeweled pallet fork striking escape wheel tooth)
   */
  public playTick(pitchMultiplier = 1.0) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    // High mechanical resonance of ruby pallet stone on steel escape wheel
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(3200 * pitchMultiplier, t);
    osc.frequency.exponentialRampToValueAtTime(1200 * pitchMultiplier, t + 0.012);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2800 * pitchMultiplier, t);
    filter.Q.setValueAtTime(8, t);

    // Very short, restrained impulse (15ms)
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.02);
  }

  /**
   * Crown click (winding pinion teeth engagement)
   */
  public playCrownClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(950, t);
    osc.frequency.exponentialRampToValueAtTime(450, t + 0.025);

    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.035);
  }

  /**
   * Soft affirmative tone when switching view or submitting enquiry
   */
  public playChime() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t); // A5 harmonic
    osc.frequency.exponentialRampToValueAtTime(1760, t + 0.12);

    gain.gain.setValueAtTime(0.02, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.38);
  }
}

export const horologyAudio = new HorologyAudioEngine();
