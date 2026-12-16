import type { ReactNode } from "react";

export interface SpeciesRenderProps {
  /** 0..1 visibility/scale of trunk & scaffold limbs */
  trunkProgress?: number;
  /** 0..1 visibility/scale of main foliage canopy */
  canopyProgress?: number;
  /** 0..1 visibility/scale of flowers, cones, or fruit */
  bloomProgress?: number;
  /** Muted pencil-silhouette mode for locked cards */
  silhouetteOnly?: boolean;
  /** CSS sway class for active leaves */
  swayClass?: string;
}

export function SpeciesRoot({
  silhouetteOnly = false,
  children,
}: {
  silhouetteOnly?: boolean;
  children: ReactNode;
}) {
  return (
    <g className={silhouetteOnly ? "species-silhouette" : undefined}>
      {children}
    </g>
  );
}

/**
 * Helper for curved pinnate palm/fern fronds radiating from an anchor point.
 */
export function PalmFrond({
  x,
  y,
  angle,
  length = 46,
  color,
  leaflets = 7,
}: {
  x: number;
  y: number;
  angle: number;
  length?: number;
  color: string;
  leaflets?: number;
}) {
  const segs = [];
  for (let i = 1; i <= leaflets; i++) {
    const t = i / (leaflets + 0.5);
    const px = t * length;
    const py = Math.pow(t, 1.7) * (length * 0.24);
    const w = (1 - Math.abs(t - 0.45)) * 12;
    segs.push(
      <path
        key={i}
        d={`M${px.toFixed(1)} ${py.toFixed(1)} Q${(px - 2).toFixed(1)} ${(
          py + w
        ).toFixed(1)} ${(px - 5).toFixed(1)} ${(py + w * 1.15).toFixed(1)}`}
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
      <path
        d={`M0 0 Q${(length * 0.52).toFixed(1)} -4 ${length} ${(
          length * 0.25
        ).toFixed(1)}`}
        stroke="#3A2E26"
        strokeWidth="1.25"
        strokeLinecap="round"
        fill="none"
      />
      {segs}
    </g>
  );
}
