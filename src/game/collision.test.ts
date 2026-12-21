import { describe, expect, it } from "vitest";
import { hitsCatcher } from "./collision";
import type { GameObject } from "../types";

function obj(x: number, y: number, r = 8): GameObject {
  return { id: 1, kind: "gold", x, y, vx: 0, vy: 0, r, alive: true };
}

describe("collision", () => {
  it("miss when above", () => {
    expect(hitsCatcher(obj(50, 10), 40, 40, 100, 18)).toBe(false);
  });
  it("hit when overlapping", () => {
    expect(hitsCatcher(obj(55, 108), 40, 40, 100, 18)).toBe(true);
  });
  it("bomb hit counts", () => {
    const b: GameObject = { ...obj(55, 108), kind: "bomb" };
    expect(hitsCatcher(b, 40, 40, 100, 18)).toBe(true);
  });
});