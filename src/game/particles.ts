import { CONFIG } from "../config";
import type { Particle } from "../types";

export class ParticleSystem {
  private particles: Particle[] = [];
  private reduced = false;

  setReduced(v: boolean) {
    this.reduced = v;
  }

  emit(x: number, y: number, color: string, count: number, speed = 120) {
    if (this.reduced) count = Math.floor(count / 3);
    const cap = CONFIG.PARTICLE_CAP;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= cap) break;
      const ang = Math.random() * Math.PI * 2;
      const sp = Math.random() * speed + 40;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 60,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        color,
        size: 2 + Math.random() * 3,
        alive: true,
      });
    }
    for (const p of this.particles) p.maxLife = Math.max(p.maxLife, p.life);
  }

  update(dt: number) {
    for (const p of this.particles) {
      if (!p.alive) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      p.life -= dt;
      if (p.life <= 0) p.alive = false;
    }
    // compact
    let w = 0;
    for (let i = 0; i < this.particles.length; i++) {
      if (this.particles[i].alive) this.particles[w++] = this.particles[i];
    }
    this.particles.length = w;
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles.length = 0;
  }
  count() {
    return this.particles.length;
  }
}