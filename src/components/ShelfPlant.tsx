import { getTreeById } from "../trees/registry";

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
  const species = getTreeById(speciesId);
  const isOak = speciesId === "oak";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Soft pot shadow */}
      <ellipse cx="0" cy="18" rx="17" ry="3" fill="#3A2E26" fillOpacity="0.13" />

      {/* Small terracotta / stoneware pot */}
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

      {/* Miniature woody trunk */}
      <path
        d="M-2 -9 C-2 -18 -1 -27 0 -34 L3 -34 C2 -27 2 -18 3 -9 Z"
        fill="#695240"
        stroke="#3A2E26"
        strokeWidth="1.15"
      />
      <path
        d="M0 -22 L-10 -29 M1 -24 L10 -31"
        stroke="#695240"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {isOak ? (
        <g>
          <path
            d="M-16 -27 C-20 -35 -12 -45 -2 -44 C4 -50 16 -46 16 -36 C21 -30 16 -21 7 -22 C0 -20 -11 -21 -16 -27 Z"
            fill={species.primaryColor}
            stroke="#3A2E26"
            strokeWidth="1.15"
          />
          <circle cx="-7" cy="-27" r="2.2" fill={species.accentColor} stroke="#3A2E26" strokeWidth="0.8" />
          <circle cx="8" cy="-30" r="2.1" fill={species.accentColor} stroke="#3A2E26" strokeWidth="0.8" />
        </g>
      ) : (
        <g>
          <path
            d="M0 -34 C-9 -35 -16 -30 -19 -24 C-12 -24 -5 -28 0 -34 Z"
            fill={species.primaryColor}
            stroke="#3A2E26"
            strokeWidth="1.1"
          />
          <path
            d="M0 -34 C-5 -43 0 -50 6 -53 C8 -45 5 -38 0 -34 Z"
            fill="#5B8057"
            stroke="#3A2E26"
            strokeWidth="1.1"
          />
          <path
            d="M1 -33 C9 -35 16 -30 20 -24 C13 -24 6 -28 1 -33 Z"
            fill="#355E40"
            stroke="#3A2E26"
            strokeWidth="1.1"
          />
          <path
            d="M-1 -34 C-8 -42 -14 -43 -18 -40 C-13 -35 -7 -33 -1 -34 Z"
            fill="#AC6947"
            stroke="#3A2E26"
            strokeWidth="1"
          />
          <circle cx="-10" cy="-23" r="2.6" fill={species.accentColor} stroke="#3A2E26" strokeWidth="0.8" />
          <circle cx="9" cy="-25" r="2.4" fill={species.accentColor} stroke="#3A2E26" strokeWidth="0.8" />
        </g>
      )}
    </g>
  );
}
