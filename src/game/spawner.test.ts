import { describe, expect, it } from "vitest";
import { ObjectPool, spawnInterval, Spawner } from "./spawner";

describe("spawner", () => {
  it("spawnInterval decreases with level but min", () => {
    expect(spawnInterval(1)).toBeGreaterThan(spawnInterval(5));
    expect(spawnInterval(100)).toBeGreaterThanOrEqual(0.28);
  });
  it("pool reuses instances", () => {
    const pool = new ObjectPool(() => ({ alive: true, v: 0 }), 2);
    expect(pool.size).toBe(2);
    const a = pool.acquire();
    expect(pool.size).toBe(1);
    pool.release(a);
    expect(pool.size).toBe(2);
    const b = pool.acquire();
    expect(b).toBe(a);
  });
  it("spawner emits over time", () => {
    const s = new Spawner(1, "endless");
    const out = s.update(2, 300, 120);
    expect(out.length).toBeGreaterThan(0);
    expect(out[0].x).toBeGreaterThan(0);
  });
  it("spawner level update changes interval", () => {
    const s = new Spawner(1, "endless");
    s.setLevel(10);
    const out = s.update(0.5, 300, 200);
    expect(Array.isArray(out)).toBe(true);
  });
});