import { CONFIG } from "../config";
import { ObjectPool, Spawner, createGameObject } from "./spawner";
import { hitsCatcher, catcherWidth } from "./collision";
import { coinValue, comboMultiplier, levelFromCoins } from "./scoring";
import { ParticleSystem } from "./particles";
import { AudioEngine } from "./audio";
import { loadRecord, saveRecord } from "./storage";
import type { GameObject, GameStatus, HudState, Mode, PowerUpKind, MalusKind } from "../types";
import * as render from "../render/canvas";

export class GameEngine {
  status: GameStatus = "idle";
  mode: Mode = "endless";
  score = 0;
  level = 1;
  lives = CONFIG.LIVES_START;
  combo = 0;
  maxCombo = 0;
  coinsCaught = 0;
  record = 0;
  timeLeft: number = CONFIG.TIMEATTACK_DURATION;
  feverTimer = 0;
  invulnTimer = 0;
  magnetTimer = 0;
  slowMoTimer = 0;
  doubleScoreTimer = 0;
  comboBoostTimer = 0;
  malusSlowdownTimer = 0;
  malusInvertTimer = 0;
  invertControls = false;
  shield = 0;
  catcherX = 0; // left
  playW = 360;
  playH = 640;
  reducedEffects = false;
  skin = "gold";
  private objects: GameObject[] = [];
  private pool = new ObjectPool<GameObject>(() => ({ id: 0, kind: "bronze", x: 0, y: 0, vx: 0, vy: 0, r: 10, alive: false }), 60);
  private particles = new ParticleSystem();
  private spawner: Spawner | null = null;
  private audio = new AudioEngine();
  private hudCb: ((h: HudState) => void) | null = null;
  // missedSince removed

  setAudio(a: AudioEngine) {
    this.audio = a;
  }
  getAudio() {
    return this.audio;
  }

  setReduced(v: boolean) {
    this.reducedEffects = v;
    this.particles.setReduced(v);
  }

  setSkin(s: string) { this.skin = s; }
  setDifficulty(d: "easy" | "normal" | "hard") {
    this.difficulty = d;
    if (this.spawner) {
      const mult = d === "easy" ? 1.3 : d === "hard" ? 0.7 : 1;
      this.spawner.setIntervalMult(mult);
    }
  }

  onHud(cb: (h: HudState) => void) {
    this.hudCb = cb;
  }

  setCatcherX(x: number) {
    const w = catcherWidth(this.playW);
    this.catcherX = Math.max(0, Math.min(this.playW - w, x));
  }

  setDimensions(w: number, h: number) {
    this.playW = Math.min(w, CONFIG.PLAY_MAX_WIDTH);
    this.playH = h;
    // center catcher initially
    if (this.status === "idle") {
      this.catcherX = (this.playW - catcherWidth(this.playW)) / 2;
    }
  }

  start(mode: Mode) {
    this.mode = mode;
    this.status = "playing";
    this.score = 0;
    this.level = 1;
    this.lives = CONFIG.LIVES_START;
    this.combo = 0;
    this.maxCombo = 0;
    this.coinsCaught = 0;
    this.timeLeft = CONFIG.TIMEATTACK_DURATION;
    this.feverTimer = 0;
    this.invulnTimer = 0;
    this.magnetTimer = 0;
    this.slowMoTimer = 0;
    this.doubleScoreTimer = 0;
    this.comboBoostTimer = 0;
    this.malusSlowdownTimer = 0;
    this.malusInvertTimer = 0;
    this.invertControls = false;
    this.shield = 0;
    this.elapsed = 0;
    this.floaters = [];
    this.objects.forEach((o) => this.pool.release(o));
    this.objects = [];
    this.particles.clear();
    this.spawner = new Spawner(1, mode);
    this.spawner.reset();
    this.setDifficulty(this.difficulty);
    this.record = loadRecord(mode);
    this.catcherX = (this.playW - catcherWidth(this.playW)) / 2;
    this.emitHud();
  }

  pause() {
    if (this.status === "playing") this.status = "paused";
    this.emitHud();
  }
  resume() {
    if (this.status === "paused") this.status = "playing";
    this.emitHud();
  }
  reset() {
    this.status = "idle";
    this.objects.forEach((o) => this.pool.release(o));
    this.objects = [];
    this.particles.clear();
    this.emitHud();
  }

  update(dt: number) {
    if (this.status !== "playing") return;
    dt = Math.min(dt, 0.05);
    this.elapsed += dt;

    const speed = (CONFIG.BASE_FALL_SPEED + (this.level - 1) * CONFIG.SPEED_PER_LEVEL) *
      (this.feverTimer > 0 ? 1.15 : 1) *
      (this.slowMoTimer > 0 ? 0.5 : 1) *
      (this.malusSlowdownTimer > 0 ? 0.6 : 1) *
      (this.difficulty === "easy" ? 0.85 : this.difficulty === "hard" ? 1.2 : 1);

    // spawner
    if (this.spawner) {
      const spawnSpeed = CONFIG.BASE_FALL_SPEED + (this.level - 1) * CONFIG.SPEED_PER_LEVEL;
      const toSpawn = this.spawner.update(dt, this.playW, spawnSpeed);
      for (const s of toSpawn) {
        const obj = createGameObject(s.kind, s.x, -20, spawnSpeed, s.extra);
        if (s.extra) obj.extra = s.extra;
        this.objects.push(obj);
      }
    }

    // magnet
    if (this.magnetTimer > 0) this.magnetTimer -= dt;

    const catcherW = catcherWidth(this.playW);
    const catcherH = CONFIG.CATCHER_HEIGHT;
    const catcherY = this.playH - CONFIG.CATCHER_Y_OFFSET - catcherH;

    // move objects
    const expiredTimed: GameObject[] = [];
    for (const o of this.objects) {
      if (!o.alive) continue;
      if (o.kind === "timedbomb" && o.timer !== undefined) {
        o.timer -= dt;
        if (o.timer <= 0) { expiredTimed.push(o); o.alive = false; this.pool.release(o); continue; }
      }
      // magnet attraction
      if (this.magnetTimer > 0 && (o.kind === "bronze" || o.kind === "silver" || o.kind === "gold" || o.kind === "diamond")) {
        const dx = this.catcherX + catcherW / 2 - o.x;
        o.vx += dx * 4 * dt;
      }
      if (o.kind === "bossbomb") {
        o.x += Math.sin(this.elapsed * 2 + o.id) * 1.2;
      }
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      // bounce sides
      if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx); }
      if (o.x > this.playW - o.r) { o.x = this.playW - o.r; o.vx = -Math.abs(o.vx); }
    }
    // timed bomb explosions
    const catcherCx = this.catcherX + catcherW / 2;
    const catcherCy = catcherY + catcherH / 2;
    for (const tb of expiredTimed) {
      if (!this.reducedEffects) this.particles.emit(tb.x, tb.y, "#E63946", 30, 220);
      this.audio.sfx("bomb");
      const dist = Math.hypot(tb.x - catcherCx, tb.y - catcherCy);
      if (dist <= CONFIG.TIMEDBOMB_RADIUS) this.applyBombPenalty();
    }

    // collision
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.magnetTimer > 0) this.magnetTimer -= dt;
    if (this.slowMoTimer > 0) this.slowMoTimer -= dt;
    if (this.doubleScoreTimer > 0) this.doubleScoreTimer -= dt;
    if (this.comboBoostTimer > 0) this.comboBoostTimer -= dt;
    if (this.malusSlowdownTimer > 0) this.malusSlowdownTimer -= dt;
    if (this.malusInvertTimer > 0) { this.malusInvertTimer -= dt; if (this.malusInvertTimer <= 0) this.invertControls = false; }
    for (const o of this.objects) {
      if (!o.alive) continue;
      if (o.y - o.r > this.playH) {
        // missed
        o.alive = false;
        this.pool.release(o);
        if (o.kind === "bronze" || o.kind === "silver" || o.kind === "gold" || o.kind === "diamond") {
          this.combo = 0;
        }
        continue;
      }
      if (hitsCatcher(o, this.catcherX, catcherW, catcherY, catcherH)) {
        o.alive = false;
        this.pool.release(o);
        this.handleHit(o);
      }
    }
    // compact objects
    this.objects = this.objects.filter((o) => o.alive);

    // particles
    this.particles.update(dt);
    this.tickShake(dt);
    // floaters
    for (const f of this.floaters) { f.y += f.vy * dt; f.life -= dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);

    // fever
    if (this.feverTimer > 0) {
      this.feverTimer -= dt;
      // spawn extra coins during fever
      if (Math.random() < 0.06) {
        const obj = createGameObject("gold", 20 + Math.random() * (this.playW - 40), -20, speed * 1.1);
        this.objects.push(obj);
      }
    }

    // time attack timer
    if (this.mode === "timeattack") {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.endGame();
      }
    }

    // level up check
    const newLevel = levelFromCoins(this.coinsCaught);
    if (newLevel > this.level) {
      this.level = newLevel;
      if (this.spawner) this.spawner.setLevel(this.level);
      this.floaters.push({ x: this.playW / 2, y: this.playH / 2, text: `NIVEAU ${this.level}!`, life: 1.2, maxLife: 1.2, color: "#00E5FF", vy: -30 });
      this.audio.sfx("levelup");
      if (!this.reducedEffects) this.particles.emit(this.playW / 2, this.playH / 2, "#FFD166", 40, 200);
      if (this.combo >= CONFIG.FEVER_COMBO_THRESHOLD) {
        this.feverTimer = CONFIG.FEVER_DURATION;
        this.audio.sfx("fever");
      }
    }

    this.emitHud();
  }

  private handleHit(o: GameObject) {
    if (o.kind === "bronze" || o.kind === "silver" || o.kind === "gold" || o.kind === "diamond") {
      this.combo += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      if (this.combo === 5 || this.combo === 10 || this.combo === 20) {
        if (!this.reducedEffects) this.particles.emit(this.playW / 2, this.playH / 3, "#00E5FF", 24, 180);
        this.audio.sfx("fever");
        this.floaters.push({ x: this.playW / 2, y: this.playH / 3, text: `COMBO x${this.combo}!`, life: 1.2, maxLife: 1.2, color: "#00E5FF", vy: -40 });
      }
      const mult = comboMultiplier(this.combo) * (this.doubleScoreTimer > 0 ? 2 : 1) * (this.comboBoostTimer > 0 ? 1.5 : 1);
      const pts = Math.round(coinValue(o.kind as "bronze" | "silver" | "gold" | "diamond") * mult);
      this.score += pts;
      this.coinsCaught += 1;
      this.floaters.push({ x: o.x, y: o.y, text: `+${pts}`, life: 0.8, maxLife: 0.8, color: "#FFD166", vy: -60 });
      if (!this.reducedEffects) this.particles.emit(o.x, o.y, "#FFD166", 12, 140);
      try { navigator.vibrate?.(8); } catch { /* */ }
      this.audio.sfx("coin", 1 + Math.min(this.combo, 10) * 0.05);
      if (this.combo >= CONFIG.FEVER_COMBO_THRESHOLD && this.feverTimer <= 0) {
        this.feverTimer = CONFIG.FEVER_DURATION;
        this.audio.sfx("fever");
      }
    } else if (o.kind === "bomb" || o.kind === "megabomb" || o.kind === "bossbomb") {
      if (this.invulnTimer > 0) {
        if (o.kind === "bossbomb" && o.hp) { o.hp--; if (o.hp <= 0) { o.alive = false; this.pool.release(o); } }
        return;
      }
      if (this.shield > 0 && o.kind !== "bossbomb") {
        this.shield -= 1;
        this.audio.sfx("powerup");
        if (!this.reducedEffects) this.particles.emit(o.x, o.y, "#00E5FF", 16, 160);
        return;
      }
      if (o.kind === "bossbomb") {
        if (o.hp && o.hp > 1) { o.hp--; this.audio.sfx("bomb"); if (!this.reducedEffects) this.particles.emit(o.x, o.y, "#E63946", 10, 140); return; }
      }
      const penalty = o.kind === "megabomb" ? CONFIG.MEGABOMB_PENALTY_LIFE : CONFIG.BOMB_PENALTY_LIFE;
      this.applyBombPenalty(penalty, o);
    } else if (o.kind === "timedbomb") {
      // handled by timer; if caught directly, trigger explosion
      if (!this.reducedEffects) this.particles.emit(o.x, o.y, "#E63946", 20, 180);
      this.audio.sfx("bomb");
      this.applyBombPenalty(CONFIG.BOMB_PENALTY_LIFE, o);
    } else if (o.kind === "malus") {
      const m = o.extra as MalusKind;
      if (m === "slowdown") this.malusSlowdownTimer = CONFIG.MALUS_SLOWDOWN_DURATION;
      if (m === "invert") { this.malusInvertTimer = CONFIG.MALUS_INVERT_DURATION; this.invertControls = true; }
      this.combo = 0;
      this.audio.sfx("bomb");
      if (!this.reducedEffects) this.particles.emit(o.x, o.y, "#FF006E", 14, 140);
    } else if (o.kind === "powerup") {
      const pu = o.extra as PowerUpKind;
      if (pu === "shield") this.shield += 1;
      if (pu === "magnet") this.magnetTimer = CONFIG.POWERUP_MAGNET_DURATION;
      if (pu === "slowmo") this.slowMoTimer = CONFIG.POWERUP_SLOWMO_DURATION;
      if (pu === "doublescore") this.doubleScoreTimer = CONFIG.POWERUP_DOUBLESCORE_DURATION;
      if (pu === "extralife") this.lives += 1;
      if (pu === "comboboost") this.comboBoostTimer = CONFIG.POWERUP_COMBOST_DURATION;
      this.audio.sfx("powerup");
      if (!this.reducedEffects) this.particles.emit(o.x, o.y, "#00E5FF", 18, 160);
    }
  }

  private applyBombPenalty(lifePenalty: number = CONFIG.BOMB_PENALTY_LIFE, o?: GameObject) {
    if (this.mode === "timeattack") {
      const pen = o?.kind === "megabomb" ? CONFIG.TIMEATTACK_BOMB_PENALTY_SEC * 2 : CONFIG.TIMEATTACK_BOMB_PENALTY_SEC;
      this.timeLeft = Math.max(0, this.timeLeft - pen);
      this.combo = 0;
      this.audio.sfx("bomb");
      if (o && !this.reducedEffects) this.particles.emit(o.x, o.y, "#E63946", 20, 180);
      this.invulnTimer = CONFIG.INVULN_DURATION;
      if (this.timeLeft <= 0) this.endGame();
    } else {
      this.lives -= lifePenalty;
      this.combo = 0;
      this.audio.sfx("bomb");
      if (o && !this.reducedEffects) this.particles.emit(o.x, o.y, "#E63946", 20, 180);
      this.invulnTimer = CONFIG.INVULN_DURATION;
      if (this.lives <= 0) this.endGame();
    }
    if (!this.reducedEffects) this.shake();
  }

  private shake() {
    // signal to renderer via a flag; simple: store shake timer
    this.shakeTimer = 0.35;
  }
  shakeTimer = 0;
  elapsed = 0;
  floaters: { x: number; y: number; text: string; life: number; maxLife: number; color: string; vy: number }[] = [];
  difficulty: "easy" | "normal" | "hard" = "normal";

  private endGame() {
    this.status = "gameover";
    saveRecord(this.mode, this.score);
    const rec = loadRecord(this.mode);
    if (this.score >= rec) this.record = this.score;
    else this.record = rec;
    this.audio.sfx("gameover");
    this.emitHud();
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    this.playW = Math.min(w, CONFIG.PLAY_MAX_WIDTH);
    this.playH = h;
    render.drawWorld(ctx, this, w, h);
  }

  emitHud() {
    if (!this.hudCb) return;
    this.hudCb({
      score: this.score,
      level: this.level,
      lives: this.lives,
      combo: this.combo,
      maxCombo: this.maxCombo,
      record: Math.max(this.record, loadRecord(this.mode)),
      timeLeft: this.timeLeft,
      status: this.status,
      mode: this.mode,
    });
  }

  // public accessors used by renderer
  getObjects() { return this.objects; }
  getParticles() { return this.particles; }
  getFloaters() { return this.floaters; }
  getCatcherX() { return this.catcherX; }
  getShake() { return this.shakeTimer; }
  tickShake(dt: number) { if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt); }
}