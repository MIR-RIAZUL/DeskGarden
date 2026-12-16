import { describe, expect, it } from "vitest";
import { nextUnlock, treeOfTheDay } from "./edgeFeatures";
import { TREE_SPECIES } from "../trees/registry";

describe("treeOfTheDay", () => {
  it("is deterministic within a day and rotates the next day", () => {
    const a = treeOfTheDay(new Date(2026, 11, 17, 9, 0));
    const b = treeOfTheDay(new Date(2026, 11, 17, 21, 30));
    const c = treeOfTheDay(new Date(2026, 11, 18, 9, 0));
    expect(a.id).toBe(b.id);
    expect(c.id).not.toBe(a.id);
    expect(TREE_SPECIES.map((t) => t.id)).toContain(a.id);
  });
});

describe("nextUnlock", () => {
  it("points a new gardener at the first locked tree", () => {
    const next = nextUnlock(0);
    expect(next?.tree.unlockMinutes).toBe(25);
    expect(next?.remainingMinutes).toBe(25);
    expect(next?.progressPct).toBe(0);
  });
  it("reports remaining minutes and progress mid-way", () => {
    const next = nextUnlock(50 * 60); // lemon unlocked at 50, guava next at 75
    expect(next?.tree.id).toBe("guava");
    expect(next?.remainingMinutes).toBe(25);
    expect(next?.progressPct).toBe(0);
    expect(nextUnlock(62.5 * 60)?.progressPct).toBe(50);
  });
  it("returns null when every tree is unlocked", () => {
    expect(nextUnlock(10_000 * 60)).toBeNull();
  });
});
