import { CONFIG } from "../config";
import type { LeaderEntry, Mode, Prefs } from "../types";

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function loadRecord(mode: Mode): number {
  const key = mode === "endless" ? CONFIG.STORAGE_KEYS.record : CONFIG.STORAGE_KEYS.recordTA;
  const raw = safeGet(key);
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

export function saveRecord(mode: Mode, score: number): void {
  const key = mode === "endless" ? CONFIG.STORAGE_KEYS.record : CONFIG.STORAGE_KEYS.recordTA;
  const cur = loadRecord(mode);
  if (score > cur) safeSet(key, String(Math.floor(score)));
}

export function loadPrefs(): Prefs {
  const raw = safeGet(CONFIG.STORAGE_KEYS.prefs);
  if (!raw) return { ...CONFIG.DEFAULT_PREFS };
  try {
    const p = JSON.parse(raw) as Partial<Prefs>;
    return {
      muted: typeof p.muted === "boolean" ? p.muted : CONFIG.DEFAULT_PREFS.muted,
      reducedEffects:
        typeof p.reducedEffects === "boolean" ? p.reducedEffects : CONFIG.DEFAULT_PREFS.reducedEffects,
      sensitivity:
        typeof p.sensitivity === "number" && p.sensitivity > 0 ? p.sensitivity : CONFIG.DEFAULT_PREFS.sensitivity,
      highContrast: typeof p.highContrast === "boolean" ? p.highContrast : CONFIG.DEFAULT_PREFS.highContrast,
      skin: typeof p.skin === "string" ? p.skin : CONFIG.DEFAULT_PREFS.skin,
      difficulty: p.difficulty === "easy" || p.difficulty === "normal" || p.difficulty === "hard" ? p.difficulty : CONFIG.DEFAULT_PREFS.difficulty,
    };
  } catch {
    return { ...CONFIG.DEFAULT_PREFS };
  }
}

export function savePrefs(prefs: Prefs): void {
  safeSet(CONFIG.STORAGE_KEYS.prefs, JSON.stringify(prefs));
}

export function loadLeaderboard(): LeaderEntry[] {
  const raw = safeGet(CONFIG.STORAGE_KEYS.leaderboard);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    const out: LeaderEntry[] = [];
    for (const e of arr) {
      if (
        e &&
        typeof e === "object" &&
        typeof (e as LeaderEntry).name === "string" &&
        typeof (e as LeaderEntry).score === "number" &&
        ((e as LeaderEntry).mode === "endless" || (e as LeaderEntry).mode === "timeattack") &&
        typeof (e as LeaderEntry).date === "number"
      ) {
        out.push({
          name: (e as LeaderEntry).name.slice(0, 12),
          score: Math.floor((e as LeaderEntry).score),
          mode: (e as LeaderEntry).mode,
          date: (e as LeaderEntry).date,
        });
      }
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 10);
  } catch {
    return [];
  }
}

export function saveLeaderboard(entries: LeaderEntry[]): void {
  safeSet(CONFIG.STORAGE_KEYS.leaderboard, JSON.stringify(entries.slice(0, 10)));
}

export function loadGameBest(game: string): number {
  const raw = safeGet(`cr_best_${game}`);
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

export function saveGameBest(game: string, score: number): void {
  const cur = loadGameBest(game);
  if (score > cur) safeSet(`cr_best_${game}`, String(Math.floor(score)));
}

export function addLeaderEntry(entry: LeaderEntry): LeaderEntry[] {
  const list = loadLeaderboard();
  list.push(entry);
  const sorted = list.sort((a, b) => b.score - a.score).slice(0, 10);
  saveLeaderboard(sorted);
  return sorted;
}