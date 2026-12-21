export type SfxName = "coin" | "bomb" | "levelup" | "powerup" | "gameover" | "fever" | "click";

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  unlocked = false;

  setMuted(v: boolean) {
    this.muted = v;
    if (this.master) this.master.gain.value = v ? 0 : 1;
  }

  unlock() {
    if (this.unlocked) return;
    try {
      const Ctor = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
        || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.unlocked = true;
    } catch {
      /* ignore */
    }
  }

  sfx(name: SfxName, pitch = 1) {
    if (!this.unlocked || !this.ctx || !this.master || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    switch (name) {
      case "coin": {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(660 * pitch, t);
        o.frequency.exponentialRampToValueAtTime(1320 * pitch, t + 0.08);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        o.connect(g).connect(this.master);
        o.start(t);
        o.stop(t + 0.13);
        break;
      }
      case "bomb": {
        const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 400;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.4, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        src.connect(f).connect(g).connect(this.master);
        src.start(t);
        // thud
        const o = ctx.createOscillator();
        const g2 = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(90, t);
        o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
        g2.gain.setValueAtTime(0.3, t);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.connect(g2).connect(this.master);
        o.start(t);
        o.stop(t + 0.2);
        break;
      }
      case "levelup": {
        [523, 659, 784, 1047].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "square";
          o.frequency.value = f;
          const s = t + i * 0.09;
          g.gain.setValueAtTime(0.12, s);
          g.gain.exponentialRampToValueAtTime(0.001, s + 0.12);
          o.connect(g).connect(this.master!);
          o.start(s);
          o.stop(s + 0.13);
        });
        break;
      }
      case "powerup": {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(440, t);
        o.frequency.exponentialRampToValueAtTime(880, t + 0.15);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        o.connect(g).connect(this.master);
        o.start(t);
        o.stop(t + 0.22);
        break;
      }
      case "gameover": {
        [392, 330, 262, 196].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sawtooth";
          o.frequency.value = f;
          const s = t + i * 0.18;
          g.gain.setValueAtTime(0.15, s);
          g.gain.exponentialRampToValueAtTime(0.001, s + 0.2);
          o.connect(g).connect(this.master!);
          o.start(s);
          o.stop(s + 0.22);
        });
        break;
      }
      case "fever": {
        for (let i = 0; i < 6; i++) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = 880 + i * 110;
          const s = t + i * 0.05;
          g.gain.setValueAtTime(0.08, s);
          g.gain.exponentialRampToValueAtTime(0.001, s + 0.15);
          o.connect(g).connect(this.master!);
          o.start(s);
          o.stop(s + 0.16);
        }
        break;
      }
      case "click": {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "square";
        o.frequency.value = 800;
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        o.connect(g).connect(this.master);
        o.start(t);
        o.stop(t + 0.06);
        break;
      }
    }
  }
}