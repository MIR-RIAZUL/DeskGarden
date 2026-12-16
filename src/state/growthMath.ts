export type DetailedGrowthStage =
  | "seed"
  | "sprout"
  | "sapling"
  | "young"
  | "mature"
  | "flowering";

export interface GrowthCurveState {
  progress: number;
  stage: DetailedGrowthStage;
  stageLabel: string;
  seedVisibility: number;
  sproutGrowth: number;
  trunkThickness: number;
  trunkHeightScale: number;
  leftBranchSpread: number;
  rightBranchSpread: number;
  crownFill: number;
  outerCanopyFill: number;
  bloomFruitScale: number;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function band(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

function easeOutQuad(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) * (1 - c);
}

export function resolveDetailedGrowthStage(progress: number): DetailedGrowthStage {
  const p = clamp01(progress);
  if (p <= 0.005) return "seed";
  if (p < 0.18) return "sprout";
  if (p < 0.4) return "sapling";
  if (p < 0.7) return "young";
  if (p < 0.92) return "mature";
  return "flowering";
}

export const DETAILED_STAGE_LABELS: Record<DetailedGrowthStage, string> = {
  seed: "Seed",
  sprout: "Sprout",
  sapling: "Sapling",
  young: "Young tree",
  mature: "Mature tree",
  flowering: "Flowering & fruiting",
};

/**
 * Maps continuous focus progress [0, 1] into smooth overlapping anatomical curves
 * so trunk thickness, uneven branch spreading, leaf density, and blossoms/fruit
 * grow organically between stages instead of snapping abruptly.
 */
export function computeGrowthCurves(progress: number): GrowthCurveState {
  const p = clamp01(progress);
  const stage = resolveDetailedGrowthStage(p);

  return {
    progress: p,
    stage,
    stageLabel: DETAILED_STAGE_LABELS[stage],
    seedVisibility: 1 - easeOutQuad(band(p, 0.03, 0.16)),
    sproutGrowth: easeOutQuad(band(p, 0.005, 0.22)),
    trunkThickness: 0.3 + 0.7 * easeOutQuad(band(p, 0.16, 0.9)),
    trunkHeightScale: 0.36 + 0.64 * easeOutQuad(band(p, 0.12, 0.68)),
    leftBranchSpread: easeOutQuad(band(p, 0.25, 0.62)),
    rightBranchSpread: easeOutQuad(band(p, 0.33, 0.72)),
    crownFill: easeOutQuad(band(p, 0.44, 0.88)),
    outerCanopyFill: easeOutQuad(band(p, 0.64, 0.94)),
    bloomFruitScale: easeOutQuad(band(p, 0.88, 1.0)),
  };
}
