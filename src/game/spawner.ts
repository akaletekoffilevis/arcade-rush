import { CONFIG } from "../config";
import type { GameObject, ObjKind, PowerUpKind, MalusKind } from "../types";

let idCounter = 1;

export class ObjectPool<T extends { alive: boolean }> {
  private pool: T[] = [];
  private factory: () => T;
  constructor(factory: () => T, initial = 0) {
    this.factory = factory;
    for (let i = 0; i < initial; i++) this.pool.push(this.factory());
  }
  acquire(): T {
    const o = this.pool.pop();
    if (o) {
      o.alive = true;
      return o;
    }
    return this.factory();
  }
  release(o: T): void {
    o.alive = false;
    this.pool.push(o);
  }
  get size(): number {
    return this.pool.length;
  }
}

export function createGameObject(kind: ObjKind, x: number, y: number, speed: number, extra?: PowerUpKind | MalusKind): GameObject {
  const r = kind === "bomb" ? 12 : kind === "megabomb" ? 16 : kind === "timedbomb" ? 13 : kind === "powerup" ? 14 : kind === "malus" ? 13 : kind === "bossbomb" ? 20 : kind === "diamond" ? 11 : 10;
  const obj: GameObject = { id: idCounter++, kind, x, y, vx: (Math.random() - 0.5) * 30, vy: speed, r, alive: true, extra };
  if (kind === "timedbomb") obj.timer = CONFIG.TIMEDBOMB_DELAY;
  if (kind === "bossbomb") obj.hp = CONFIG.BOSSBOMB_HP;
  if (kind === "powerup" && !extra) obj.extra = pickPowerUp();
  if (kind === "malus" && !extra) obj.extra = pickMalus();
  return obj;
}

export function spawnInterval(level: number): number {
  const v = CONFIG.SPAWN_INTERVAL_BASE - (level - 1) * 0.08;
  return Math.max(CONFIG.SPAWN_INTERVAL_MIN, v);
}

export function pickKind(_level: number, _mode: "endless" | "timeattack"): ObjKind {
  const roll = Math.random();
  let acc = 0;
  const probs: [ObjKind, number][] = [
    ["powerup", CONFIG.POWERUP_PROBABILITY],
    ["megabomb", CONFIG.MEGABOMB_PROBABILITY],
    ["timedbomb", CONFIG.TIMEDBOMB_PROBABILITY],
    ["malus", CONFIG.MALUS_PROBABILITY],
    ["bossbomb", CONFIG.BOSSBOMB_PROBABILITY],
    ["bomb", CONFIG.BOMB_PROBABILITY],
  ];
  for (const [kind, p] of probs) {
    acc += p;
    if (roll < acc) return kind;
  }
  const coinRoll = Math.random();
  if (coinRoll < 0.1) return "diamond";
  if (coinRoll < 0.55) return "bronze";
  if (coinRoll < 0.85) return "silver";
  return "gold";
}

export function pickPowerUp(): PowerUpKind {
  const r = Math.random();
  if (r < 0.2) return "shield";
  if (r < 0.4) return "magnet";
  if (r < 0.55) return "slowmo";
  if (r < 0.7) return "doublescore";
  if (r < 0.85) return "extralife";
  return "comboboost";
}

export function pickMalus(): MalusKind {
  return Math.random() < 0.5 ? "slowdown" : "invert";
}

export class Spawner {
  private timer = 0;
  private interval: number;
  private level: number;
  private mode: "endless" | "timeattack";
  constructor(level: number, mode: "endless" | "timeattack") {
    this.level = level;
    this.mode = mode;
    this.interval = spawnInterval(level);
  }
  setLevel(level: number) {
    this.level = level;
    this.interval = spawnInterval(level);
  }
  setIntervalMult(mult: number) {
    this.interval = spawnInterval(this.level) * mult;
  }
  update(dt: number, playW: number, _speed: number): { kind: ObjKind; x: number; extra?: PowerUpKind | MalusKind }[] {
    this.timer += dt;
    const out: { kind: ObjKind; x: number; extra?: PowerUpKind | MalusKind }[] = [];
    while (this.timer >= this.interval) {
      this.timer -= this.interval;
      const kind = pickKind(this.level, this.mode);
      const x = 20 + Math.random() * (playW - 40);
      let extra: PowerUpKind | MalusKind | undefined;
      if (kind === "powerup") extra = pickPowerUp();
      if (kind === "malus") extra = pickMalus();
      out.push({ kind, x, extra });
    }
    return out;
  }
  reset() {
    this.timer = 0;
  }
}