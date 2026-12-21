import { describe, expect, it } from "vitest";
import { coinValue, comboMultiplier, levelFromCoins, nextLevelThreshold } from "./scoring";

describe("scoring", () => {
  it("coin values", () => {
    expect(coinValue("bronze")).toBe(1);
    expect(coinValue("silver")).toBe(2);
    expect(coinValue("gold")).toBe(5);
  });
  it("combo multiplier", () => {
    expect(comboMultiplier(0)).toBe(1);
    expect(comboMultiplier(4)).toBe(1);
    expect(comboMultiplier(5)).toBe(1.5);
    expect(comboMultiplier(10)).toBe(2);
    expect(comboMultiplier(20)).toBe(3);
  });
  it("level from coins", () => {
    expect(levelFromCoins(0)).toBe(1);
    expect(levelFromCoins(9)).toBe(1);
    expect(levelFromCoins(10)).toBe(2);
    expect(levelFromCoins(25)).toBe(3);
  });
  it("next level threshold", () => {
    expect(nextLevelThreshold(1)).toBe(10);
    expect(nextLevelThreshold(2)).toBe(20);
  });
});