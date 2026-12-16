export type TreeRegion = "south-asia" | "world";

export type GrowthStage = 1 | 2 | 3 | 4 | 5;

export interface TreeSpeciesMeta {
  id: string;
  name: string;
  banglaName?: string;
  latinName: string;
  region: TreeRegion;
  isFruit: boolean;
  isFlowering: boolean;
  unlockMinutes: number;
  silhouetteNote: string;
  barkNote: string;
  leafNote: string;
  fruitOrFlowerNote: string;
  fact: string;
  primaryColor: string;
  accentColor: string;
}

export const GROWTH_STAGE_LABELS: Record<GrowthStage, string> = {
  1: "Seed",
  2: "Sapling",
  3: "Young Tree",
  4: "Mature Tree",
  5: "Flowering & Fruiting",
};

export function progressToGrowthStage(progress: number): GrowthStage {
  if (progress < 0.1) return 1;
  if (progress < 0.3) return 2;
  if (progress < 0.65) return 3;
  if (progress < 0.9) return 4;
  return 5;
}
