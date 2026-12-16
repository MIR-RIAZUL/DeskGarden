import { SpeciesArtwork } from "../trees/art/SpeciesIllustration";

interface ShelfPlantProps {
  speciesId: string;
  x: number;
  y: number;
  scale?: number;
}

/**
 * Compact potted mature specimen placed along the wooden windowsill shelf
 * whenever the user completes a focus session.
 */
export function ShelfPlant({ speciesId, x, y, scale = 1 }: ShelfPlantProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="18" rx="17" ry="3" fill="#3A2E26" fillOpacity="0.13" />
      <path
        d="M-13 -4 L13 -4 L10 17 Q0 19 -10 17 Z"
        fill="#C86D51"
        stroke="#3A2E26"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <rect
        x="-15"
        y="-8"
        width="30"
        height="4.5"
        rx="1.5"
        fill="#D47B5E"
        stroke="#3A2E26"
        strokeWidth="1.2"
      />
      <path
        d="M-11 -8 Q0 -12 11 -8 Z"
        fill="#594232"
        stroke="#3A2E26"
        strokeWidth="1"
      />

      <g transform="translate(0, -8) scale(0.36) translate(-90, -154)">
        <SpeciesArtwork
          speciesId={speciesId}
          trunkProgress={1}
          canopyProgress={1}
          bloomProgress={1}
        />
      </g>
    </g>
  );
}
