import type { AlarmLevel } from '../types/app';

class AlarmAudioEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private activeOsc: OscillatorNode | null = null;
  private isPlaying = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, durationMs: number, volume: number, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, Math.min(0.65, volume)), ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.04);
    this.activeOsc = osc;
  }

  public start(level: AlarmLevel, volume = 0.45, repeat = true) {
    this.stop();
    this.isPlaying = true;

    const runCycle = () => {
      if (!this.isPlaying) return;

      if (level === 'discreet') {
        this.playTone(320, 140, Math.min(volume, 0.14), 'sine');
        if (repeat) this.timerId = window.setTimeout(runCycle, 1800);
      } else if (level === 'caution') {
        this.playTone(620, 220, Math.min(volume, 0.35), 'triangle');
        window.setTimeout(() => {
          if (this.isPlaying) this.playTone(480, 220, Math.min(volume, 0.35), 'triangle');
        }, 280);
        if (repeat) this.timerId = window.setTimeout(runCycle, 1200);
      } else if (level === 'panic') {
        const ctx = this.ensureContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const now = ctx.currentTime;
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.linearRampToValueAtTime(1240, now + 0.45);
        osc.frequency.linearRampToValueAtTime(660, now + 0.9);
        gain.gain.setValueAtTime(Math.max(0.01, Math.min(0.55, volume)), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.94);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.96);
        this.activeOsc = osc;
        if (repeat) this.timerId = window.setTimeout(runCycle, 960);
      } else {
        // Distress SOS Morse pattern: ... --- ...
        const unit = 120;
        const pattern = [
          { d: unit, g: unit },
          { d: unit, g: unit },
          { d: unit, g: unit * 2.5 },
          { d: unit * 3, g: unit },
          { d: unit * 3, g: unit },
          { d: unit * 3, g: unit * 2.5 },
          { d: unit, g: unit },
          { d: unit, g: unit },
          { d: unit, g: unit * 4 },
        ];
        let elapsed = 0;
        for (const step of pattern) {
          window.setTimeout(() => {
            if (this.isPlaying) {
              this.playTone(960, step.d, Math.min(volume, 0.5), 'square');
            }
          }, elapsed);
          elapsed += step.d + step.g;
        }
        if (repeat) this.timerId = window.setTimeout(runCycle, elapsed);
      }
    };

    runCycle();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.activeOsc) {
      try {
        this.activeOsc.stop();
      } catch {
        // Already stopped
      }
      this.activeOsc = null;
    }
  }
}

export const alarmEngine = new AlarmAudioEngine();
