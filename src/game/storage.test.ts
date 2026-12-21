import { beforeEach, describe, expect, it } from "vitest";
import {
  addLeaderEntry,
  loadLeaderboard,
  loadPrefs,
  loadRecord,
  savePrefs,
  saveRecord,
} from "./storage";

beforeEach(() => {
  localStorage.clear();
});

describe("storage", () => {
  it("loadRecord defaults to 0", () => {
    expect(loadRecord("endless")).toBe(0);
    expect(loadRecord("timeattack")).toBe(0);
  });

  it("saveRecord persists best only", () => {
    saveRecord("endless", 5);
    expect(loadRecord("endless")).toBe(5);
    saveRecord("endless", 3);
    expect(loadRecord("endless")).toBe(5);
    saveRecord("endless", 10);
    expect(loadRecord("endless")).toBe(10);
  });

  it("loadPrefs defaults", () => {
    expect(loadPrefs()).toEqual({ muted: false, reducedEffects: false, sensitivity: 1, highContrast: false, skin: "gold", difficulty: "normal" });
  });

  it("savePrefs/loadPrefs roundtrip", () => {
    savePrefs({ muted: true, reducedEffects: true, sensitivity: 2, highContrast: true, skin: "plasma", difficulty: "hard" });
    expect(loadPrefs()).toEqual({ muted: true, reducedEffects: true, sensitivity: 2, highContrast: true, skin: "plasma", difficulty: "hard" });
  });

  it("loadPrefs handles corrupt json", () => {
    localStorage.setItem("cr_prefs", "{bad");
    expect(loadPrefs()).toEqual({ muted: false, reducedEffects: false, sensitivity: 1, highContrast: false, skin: "gold", difficulty: "normal" });
  });

  it("leaderboard sorted desc capped at 10", () => {
    for (let i = 0; i < 12; i++) {
      addLeaderEntry({ name: `p${i}`, score: i * 5, mode: "endless", date: i });
    }
    const lb = loadLeaderboard();
    expect(lb.length).toBe(10);
    expect(lb[0].score).toBe(55);
    expect(lb[9].score).toBe(10);
  });
});