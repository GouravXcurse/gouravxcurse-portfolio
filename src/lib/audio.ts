"use client";

export type SoundCue =
  | "click"
  | "hover"
  | "transition"
  | "theme"
  | "success"
  | "error"
  | "terminal"
  | "circuit"
  | "robotHappy"
  | "robotSleep"
  | "robotAlert"
  | "droneStart";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private volume = 0.25;

  setConfig(enabled: boolean, volume: number) {
    if (enabled && !this.enabled && typeof window !== "undefined") {
      window.addEventListener("pointerdown", () => this.ensureContext(), {once:true});
    }
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(cue: SoundCue) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(this.volume * 0.35, now);
    master.connect(ctx.destination);

    switch (cue) {
      case "click": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
        g.gain.setValueAtTime(0.45, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.055);
        break;
      }
      case "hover": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1100, now);
        osc.frequency.exponentialRampToValueAtTime(1420, now + 0.028);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.035);
        break;
      }
      case "transition": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.28);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.32);
        break;
      }
      case "theme": {
        const freqs = [320, 480, 640];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          const t = now + idx * 0.04;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.18, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
          osc.connect(g).connect(master);
          osc.start(t);
          osc.stop(t + 0.2);
        });
        break;
      }
      case "success": {
        [523.25, 659.25, 783.99].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          const t = now + i * 0.055;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.2, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          osc.connect(g).connect(master);
          osc.start(t);
          osc.stop(t + 0.24);
        });
        break;
      }
      case "error": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(160, now + 0.18);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }
      case "terminal": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(880, now);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.04);
        break;
      }
      case "circuit": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case "robotHappy": {
        [587, 880, 1174].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          const t = now + i * 0.05;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.18, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
          osc.connect(g).connect(master);
          osc.start(t);
          osc.stop(t + 0.12);
        });
        break;
      }
      case "robotSleep": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.25);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      case "robotAlert": {
        [680, 960].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          const t = now + i * 0.07;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.2, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
          osc.connect(g).connect(master);
          osc.start(t);
          osc.stop(t + 0.1);
        });
        break;
      }
      case "droneStart": {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.45);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(500, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18, now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(filter).connect(g).connect(master);
        osc.start(now);
        osc.stop(now + 0.52);
        break;
      }
    }
  }
}

export const soundEngine = new SoundEngine();
