import { getTreeById } from "../registry";
import type { SpeciesRenderProps } from "./botanicalShapes";
import { renderSouthAsiaSpecies } from "./southAsiaArt";
import { renderWorldSpecies } from "./worldArt";

interface SpeciesArtworkProps extends SpeciesRenderProps {
  speciesId: string;
}

export function SpeciesArtwork({ speciesId, ...props }: SpeciesArtworkProps) {
  const meta = getTreeById(speciesId);
  if (meta.region === "south-asia") {
    return renderSouthAsiaSpecies(speciesId, props);
  }
  return renderWorldSpecies(speciesId, props);
}

/**
 * Standalone botanical specimen plate SVG used in Collection cards and inspection.
 */
export function SpeciesPlateSvg({
  speciesId,
  silhouetteOnly = false,
  size = 132,
}: {
  speciesId: string;
  silhouetteOnly?: boolean;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
    >
      {/* Gentle earthy ground mound */}
      <ellipse
        cx="90"
        cy="155"
        rx="34"
        ry="5.5"
        fill={silhouetteOnly ? "#DDD5C6" : "#DFD4C0"}
      />
      <path
        d="M58 155 Q90 151 122 155"
        stroke={silhouetteOnly ? "#B8AC99" : "#8F7C67"}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <SpeciesArtwork
        speciesId={speciesId}
        silhouetteOnly={silhouetteOnly}
        trunkProgress={1}
        canopyProgress={1}
        bloomProgress={silhouetteOnly ? 0 : 1}
      />
    </svg>
  );
}
