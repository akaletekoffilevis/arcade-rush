export type Mode = "endless" | "timeattack";
export type CoinKind = "bronze" | "silver" | "gold" | "diamond";
export type PowerUpKind = "shield" | "magnet" | "slowmo" | "doublescore" | "extralife" | "comboboost";
export type MalusKind = "slowdown" | "invert";
export type ObjKind = CoinKind | "bomb" | "megabomb" | "timedbomb" | "malus" | "powerup" | "bossbomb";
export type GameStatus = "idle" | "playing" | "paused" | "gameover";

export interface GameObject {
  id: number;
  kind: ObjKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alive: boolean;
  extra?: PowerUpKind | MalusKind;
  timer?: number;
  hp?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  alive: boolean;
}

export interface Prefs {
  muted: boolean;
  reducedEffects: boolean;
  sensitivity: number;
  highContrast: boolean;
  skin: string;
  difficulty: "easy" | "normal" | "hard";
}

export interface LeaderEntry {
  name: string;
  score: number;
  mode: Mode;
  date: number;
}

export interface Floater {
  x: number; y: number; text: string; life: number; maxLife: number; color: string; vy: number;
}
export interface HudState {
  score: number;
  level: number;
  lives: number;
  combo: number;
  maxCombo: number;
  record: number;
  timeLeft: number;
  status: GameStatus;
  mode: Mode;
}