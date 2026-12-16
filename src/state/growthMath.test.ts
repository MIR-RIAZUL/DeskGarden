import { describe, expect, it } from "vitest";
import { computeGrowthCurves, resolveDetailedGrowthStage } from "./growthMath";

describe("growthMath", () => {
  it("maps progress across all botanical stages smoothly", () => {
    expect(resolveDetailedGrowthStage(0)).toBe("seed");
    expect(resolveDetailedGrowthStage(0.08)).toBe("sprout");
    expect(resolveDetailedGrowthStage(0.28)).toBe("sapling");
    expect(resolveDetailedGrowthStage(0.55)).toBe("young");
    expect(resolveDetailedGrowthStage(0.82)).toBe("mature");
    expect(resolveDetailedGrowthStage(0.96)).toBe("flowering");
    expect(resolveDetailedGrowthStage(1)).toBe("flowering");
  });

  it("grows trunk, uneven branches, and canopy continuously without sudden jumps", () => {
    const samples = [0, 0.05, 0.15, 0.3, 0.5, 0.7, 0.9, 1.0].map((p) =>
      computeGrowthCurves(p)
    );

    // Seed fades out as sprout emerges
    expect(samples[0].seedVisibility).toBe(1);
    expect(samples[2].seedVisibility).toBeLessThan(0.5);
    expect(samples[3].seedVisibility).toBe(0);

    // Trunk thickens monotonically across samples
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i].trunkThickness).toBeGreaterThanOrEqual(
        samples[i - 1].trunkThickness
      );
      expect(samples[i].crownFill).toBeGreaterThanOrEqual(samples[i - 1].crownFill);
    }

    // Left branch starts slightly ahead of right branch for natural asymmetry
    const at30 = computeGrowthCurves(0.3);
    expect(at30.leftBranchSpread).toBeGreaterThan(0);
    expect(at30.rightBranchSpread).toBe(0);

    // Flowers/fruit only appear near completion (88%..100%)
    expect(computeGrowthCurves(0.8).bloomFruitScale).toBe(0);
    expect(computeGrowthCurves(1.0).bloomFruitScale).toBe(1);
  });
});
