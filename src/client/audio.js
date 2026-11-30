class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, type = 'sine', duration = 0.1, gainVal = 0.14, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playLane() { this.tone(320, 'triangle', 0.08, 0.12, 460); }
  playJump() { this.tone(240, 'sine', 0.18, 0.15, 580); }
  playRoll() { this.tone(280, 'sawtooth', 0.14, 0.1, 130); }
  playUpvote(combo = 0) {
    const base = 520 + Math.min(combo, 15) * 35;
    this.tone(base, 'sine', 0.11, 0.14, base * 1.25);
  }
  playPowerup() {
    this.tone(440, 'triangle', 0.12, 0.16, 660);
    setTimeout(() => this.tone(660, 'triangle', 0.18, 0.16, 880), 90);
  }
  playStumble() { this.tone(170, 'sawtooth', 0.25, 0.2, 85); }
  playCrash() { this.tone(130, 'sawtooth', 0.45, 0.25, 42); }
}

export const sound = new SoundEngine();
