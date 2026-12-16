import { computeGrowthCurves } from "../state/growthMath";
import { SpeciesArtwork } from "../trees/art/SpeciesIllustration";
import { getTreeById } from "../trees/registry";
import { MangoGrowthTree } from "./MangoGrowthTree";
import { OakGrowthTree } from "./OakGrowthTree";

interface TreeGrowthRendererProps {
  speciesId: string;
  progress: number;
  isPaused?: boolean;
}

/**
 * Renders any of the 36 species at continuous growth progress [0, 1].
 * Mango and Oak use bespoke layered curves; all other 34 species use their
 * species-accurate botanical artwork scaled smoothly from seed -> sprout ->
 * trunk/canopy -> flowering/fruiting inside the hero terracotta pot.
 */
export function TreeGrowthRenderer({
  speciesId,
  progress,
  isPaused = false,
}: TreeGrowthRendererProps) {
  if (speciesId === "mango") {
    return <MangoGrowthTree progress={progress} isPaused={isPaused} />;
  }
  if (speciesId === "oak") {
    return <OakGrowthTree progress={progress} isPaused={isPaused} />;
  }

  const meta = getTreeById(speciesId);
  const c = computeGrowthCurves(progress);
  const swayClass = isPaused ? "sway-foliage sway-paused" : "sway-foliage";
  const saplingFade = Math.min(1, Math.max(0, (c.progress - 0.14) / 0.14));
  const sproutFade = c.sproutGrowth * (1 - Math.min(1, Math.max(0, (c.progress - 0.22) / 0.14)));

  return (
    <g id={`hero-tree-${speciesId}`}>
      {/* Grounded shadow & terracotta pot */}
      <ellipse cx="340" cy="279" rx="54" ry="7.5" fill="#3A2E26" fillOpacity="0.16" />
      <path
        d="M294 274 Q340 280 386 274 L382 280 Q340 285 298 280 Z"
        fill="#B65E43"
        stroke="#3A2E26"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M300 220 L380 220 L370 274 Q340 279 310 274 Z"
        fill="#C86D51"
        stroke="#3A2E26"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M352 221 L378 221 L369 273 Q357 276 347 276 Z"
        fill="#B55B40"
        fillOpacity="0.55"
      />
      <path
        d="M294 210 Q340 207 386 210 L384 222 Q340 225 296 222 Z"
        fill="#D3785B"
        stroke="#3A2E26"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M302 211 Q340 198 378 211 Q340 215 302 211 Z"
        fill="#594232"
        stroke="#3A2E26"
        strokeWidth="1.3"
      />

      {/* Stage 0: Seed */}
      {c.seedVisibility > 0.01 && (
        <g opacity={c.seedVisibility}>
          <ellipse cx="340" cy="206" rx="6.5" ry="4.2" fill="#9E7B48" stroke="#3A2E26" strokeWidth="1.2" />
        </g>
      )}

      {/* Stage 1: Sprout */}
      {c.sproutGrowth > 0.01 && sproutFade > 0.02 && (
        <g
          opacity={sproutFade}
          transform={`translate(340, 208) scale(${0.4 + 0.6 * c.sproutGrowth}, ${c.sproutGrowth}) translate(-340, -208)`}
        >
          <path d="M340 208 Q339 190 341 176" stroke="#486E43" strokeWidth="2.3" strokeLinecap="round" />
          <g className={swayClass}>
            <path
              d="M341 178 C333 171 324 170 318 175 C324 181 333 182 341 178 Z"
              fill={meta.primaryColor}
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
            <path
              d="M341 176 C348 167 358 165 365 170 C359 177 350 179 341 176 Z"
              fill="#7E9A82"
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
          </g>
        </g>
      )}

      {/* Stage 2..5: Species-accurate tree growing out of the pot */}
      {saplingFade > 0.01 && (
        <g
          opacity={saplingFade}
          transform="translate(340, 209) scale(1.18) translate(-90, -154)"
        >
          <SpeciesArtwork
            speciesId={speciesId}
            trunkProgress={c.trunkHeightScale}
            canopyProgress={Math.max(0.15, c.crownFill * 0.7 + c.outerCanopyFill * 0.3)}
            bloomProgress={c.bloomFruitScale}
            swayClass={swayClass}
          />
        </g>
      )}
    </g>
  );
}
