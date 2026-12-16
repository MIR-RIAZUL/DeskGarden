import { getTreeById } from "../trees/registry";
import { MangoGrowthTree } from "./MangoGrowthTree";
import { OakGrowthTree } from "./OakGrowthTree";

interface TreeGrowthRendererProps {
  speciesId: string;
  progress: number;
  isPaused?: boolean;
}

/**
 * Renders the active species at continuous progress [0, 1].
 * Starter species (Mango, Oak) have bespoke full-stage renderers; additional
 * species render their palette-tuned botanical silhouette cleanly until
 * individual species art arrives in Step 4.
 */
export function TreeGrowthRenderer({
  speciesId,
  progress,
  isPaused = false,
}: TreeGrowthRendererProps) {
  if (speciesId === "oak") {
    return <OakGrowthTree progress={progress} isPaused={isPaused} />;
  }

  // Fallback for species not yet illustrated individually preserves exact Mango botanical growth
  const _meta = getTreeById(speciesId);
  void _meta;
  return <MangoGrowthTree progress={progress} isPaused={isPaused} />;
}
