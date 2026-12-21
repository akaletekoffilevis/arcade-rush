import { CONFIG } from "../config";
import type { CoinKind } from "../types";

export function coinValue(kind: CoinKind): number {
  return CONFIG.COIN_VALUES[kind] ?? 0;
}

export function comboMultiplier(combo: number): number {
  for (const { min, mult } of CONFIG.COMBO_MULTIPLIERS) {
    if (combo >= min) return mult;
  }
  return 1;
}

export function levelFromCoins(coins: number): number {
  return Math.floor(coins / CONFIG.LEVEL_COINS_STEP) + 1;
}

export function nextLevelThreshold(level: number): number {
  return level * CONFIG.LEVEL_COINS_STEP;
}

export function spawnInterval(level: number): number {
  const v = CONFIG.SPAWN_INTERVAL_BASE - (level - 1) * 0.08;
  return Math.max(CONFIG.SPAWN_INTERVAL_MIN, v);
}

export function fallSpeed(level: number): number {
  return CONFIG.BASE_FALL_SPEED + (level - 1) * CONFIG.SPEED_PER_LEVEL;
}