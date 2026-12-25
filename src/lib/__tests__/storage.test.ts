import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrainRotScore } from "../dimensions";
import { addEntry, getHistory, getPercentile } from "../storage";

const score = (overall: number) => ({ overall }) as BrainRotScore;

describe("history in localStorage", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the newest 100 entries", () => {
    for (let i = 0; i < 101; i++) addEntry(`thought ${i}`, "tweet", score(i % 100));

    expect(getHistory()).toHaveLength(100);
    expect(getHistory()[0].text).toBe("thought 100");
  });

  it("has no percentile until there is an earlier score to compare with", () => {
    addEntry("first", "tweet", score(90));

    expect(getPercentile(90)).toBeNull();
  });

  it("compares the latest score with earlier ones only", () => {
    addEntry("first", "tweet", score(20));
    addEntry("second", "tweet", score(80));

    expect(getPercentile(80)).toBe(100);
  });
});
