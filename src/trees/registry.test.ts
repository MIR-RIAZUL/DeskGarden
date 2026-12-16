import { describe, expect, it } from "vitest";
import { TREE_SPECIES, formatUnlockDuration, getTreeById } from "./registry";

describe("tree registry", () => {
  it("contains 36 unique species sorted by unlock minutes with starters at 0m", () => {
    expect(TREE_SPECIES).toHaveLength(36);

    const ids = new Set(TREE_SPECIES.map((t) => t.id));
    expect(ids.size).toBe(36);

    const southAsia = TREE_SPECIES.filter((t) => t.region === "south-asia");
    const world = TREE_SPECIES.filter((t) => t.region === "world");
    expect(southAsia).toHaveLength(16);
    expect(world).toHaveLength(20);

    expect(getTreeById("mango").unlockMinutes).toBe(0);
    expect(getTreeById("oak").unlockMinutes).toBe(0);

    for (let i = 1; i < TREE_SPECIES.length; i++) {
      expect(TREE_SPECIES[i].unlockMinutes).toBeGreaterThanOrEqual(
        TREE_SPECIES[i - 1].unlockMinutes
      );
    }
  });

  it("formats unlock durations cleanly", () => {
    expect(formatUnlockDuration(0)).toBe("Unlocked at start");
    expect(formatUnlockDuration(25)).toBe("25m total focus");
    expect(formatUnlockDuration(120)).toBe("2h total focus");
    expect(formatUnlockDuration(150)).toBe("2h 30m total focus");
  });
});
