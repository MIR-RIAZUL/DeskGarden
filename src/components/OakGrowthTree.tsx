import { computeGrowthCurves } from "../state/growthMath";

interface TreeGrowthProps {
  progress: number;
  isPaused?: boolean;
}

/**
 * Continuous botanical growth SVG for English Oak (Quercus robur):
 * - 0%: acorn resting in soil
 * - 1..18%: sturdy little shoot + first scalloped oak leaves
 * - 18..94%: thick gnarled dark-brown trunk, crooked boughs, wavy-lobed leaf clouds
 * - 94..100%: golden-tan acorns with textured caps
 */
export function OakGrowthTree({ progress, isPaused = false }: TreeGrowthProps) {
  const c = computeGrowthCurves(progress);
  const swayClass = isPaused ? "sway-foliage sway-paused" : "sway-foliage";
  const swayAltClass = isPaused ? "sway-foliage-alt sway-paused" : "sway-foliage-alt";

  const saplingFade = Math.min(1, Math.max(0, (c.progress - 0.15) / 0.12));
  const sproutFade = c.sproutGrowth * (1 - Math.min(1, Math.max(0, (c.progress - 0.24) / 0.14)));
  const crownRiseY = (1 - c.trunkHeightScale) * 78;

  return (
    <g id="hero-oak-tree">
      <ellipse cx="340" cy="279" rx="54" ry="7.5" fill="#3A2E26" fillOpacity="0.16" />

      {/* Terracotta saucer & pot */}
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

      {/* Acorn seed */}
      {c.seedVisibility > 0.01 && (
        <g opacity={c.seedVisibility}>
          <ellipse cx="340" cy="205" rx="7" ry="5" fill="#9E7B48" stroke="#3A2E26" strokeWidth="1.2" />
          <path
            d="M332 203 Q340 197 348 203 Z"
            fill="#6B5038"
            stroke="#3A2E26"
            strokeWidth="1.15"
          />
        </g>
      )}

      {/* Sprout */}
      {c.sproutGrowth > 0.01 && sproutFade > 0.02 && (
        <g
          opacity={sproutFade}
          transform={`translate(340, 208) scale(${0.4 + 0.6 * c.sproutGrowth}, ${c.sproutGrowth}) translate(-340, -208)`}
        >
          <path d="M340 208 L340 176" stroke="#544235" strokeWidth="2.6" strokeLinecap="round" />
          <g className={swayClass}>
            <path
              d="M340 179 C334 174 328 175 324 173 C321 177 325 184 332 183 C336 183 338 181 340 179 Z"
              fill="#4E7347"
              stroke="#3A2E26"
              strokeWidth="1.2"
            />
            <path
              d="M340 177 C346 171 352 172 357 170 C359 175 354 181 348 180 C344 180 342 179 340 177 Z"
              fill="#688A5B"
              stroke="#3A2E26"
              strokeWidth="1.2"
            />
          </g>
        </g>
      )}

      {/* Gnarled Oak Trunk & Lobed Canopy */}
      {saplingFade > 0.01 && (
        <g opacity={saplingFade}>
          <g
            transform={`translate(340, 209) scale(${c.trunkThickness}, ${c.trunkHeightScale}) translate(-340, -209)`}
          >
            <path
              d="M330 209 C333 190 334 168 334 146 C334 134 337 123 341 115 L348 117 C345 128 345 141 346 156 C346 178 348 195 352 209 Z"
              fill="#544235"
              stroke="#3A2E26"
              strokeWidth={1.5 / Math.max(0.55, c.trunkThickness)}
              strokeLinejoin="round"
            />
            <path
              d="M337 201 L338 164 M343 197 L342 170"
              stroke="#32251D"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.7"
            />
          </g>

          {c.leftBranchSpread > 0.01 && (
            <g
              opacity={Math.min(1, c.leftBranchSpread * 1.4)}
              transform={`translate(336, 152) scale(${c.leftBranchSpread}) translate(-336, -152)`}
            >
              <path
                d="M335 156 C319 148 303 147 288 138 L291 132 C305 140 321 141 337 148 Z"
                fill="#544235"
                stroke="#3A2E26"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {c.rightBranchSpread > 0.01 && (
            <g
              opacity={Math.min(1, c.rightBranchSpread * 1.4)}
              transform={`translate(344, 144) scale(${c.rightBranchSpread}) translate(-344, -144)`}
            >
              <path
                d="M344 148 C360 139 376 138 394 127 L390 122 C374 131 359 133 344 141 Z"
                fill="#544235"
                stroke="#3A2E26"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Sculptural wavy-lobed oak foliage clusters */}
          {c.outerCanopyFill > 0.02 && (
            <g className={swayAltClass} opacity={c.outerCanopyFill}>
              <path
                d="M276 146 C262 140 258 124 270 116 C276 105 295 103 305 113 C315 123 308 148 276 146 Z"
                fill="#294A33"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M402 140 C419 135 424 118 411 108 C406 96 385 95 375 107 C368 120 379 142 402 140 Z"
                fill="#2D5037"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Central wavy oak crown */}
          <g
            className={swayClass}
            transform={`translate(0, ${crownRiseY.toFixed(1)}) translate(340, 122) scale(${0.38 + 0.62 * Math.max(c.crownFill, saplingFade * 0.45)}) translate(-340, -122)`}
          >
            <path
              d="M300 121 C288 112 292 92 308 87 C313 71 334 62 350 71 C364 62 385 73 386 90 C398 98 395 117 378 122 C365 130 347 126 338 125 C325 129 309 128 300 121 Z"
              fill="#3B5E3A"
              stroke="#3A2E26"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path
              d="M318 103 C313 94 322 80 335 81 C342 72 359 75 362 88 C371 95 364 110 350 111 C336 114 322 111 318 103 Z"
              fill="#567C4F"
              stroke="#3A2E26"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>

          {c.leftBranchSpread > 0.2 && (
            <g
              className={swayAltClass}
              opacity={c.leftBranchSpread}
              transform={`translate(292, 134) scale(${0.35 + 0.65 * c.leftBranchSpread}) translate(-292, -134)`}
            >
              <path
                d="M268 148 C256 140 262 122 276 120 C284 109 305 113 310 126 C318 135 308 152 292 151 C282 154 273 152 268 148 Z"
                fill="#4B7247"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {c.rightBranchSpread > 0.2 && (
            <g
              className={swayClass}
              opacity={c.rightBranchSpread}
              transform={`translate(390, 128) scale(${0.35 + 0.65 * c.rightBranchSpread}) translate(-390, -128)`}
            >
              <path
                d="M366 132 C360 120 370 104 386 107 C397 98 416 105 416 121 C424 132 411 146 394 143 C381 145 370 140 366 132 Z"
                fill="#5E8354"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Stage 5: Golden-tan Acorns */}
          {c.bloomFruitScale > 0.02 && (
            <g className={swayClass} opacity={c.bloomFruitScale}>
              <g transform="translate(287, 146)">
                <ellipse cx="0" cy="4" rx="4.2" ry="5.5" fill="#A8824B" stroke="#3A2E26" strokeWidth="1.1" />
                <path d="M-4.6 1 Q0 -4 4.6 1 Z" fill="#6B5038" stroke="#3A2E26" strokeWidth="1.1" />
              </g>
              <g transform="translate(345, 114)">
                <ellipse cx="0" cy="4" rx="4.2" ry="5.5" fill="#B58E54" stroke="#3A2E26" strokeWidth="1.1" />
                <path d="M-4.6 1 Q0 -4 4.6 1 Z" fill="#6B5038" stroke="#3A2E26" strokeWidth="1.1" />
              </g>
              <g transform="translate(395, 134)">
                <ellipse cx="0" cy="4" rx="4" ry="5.2" fill="#A8824B" stroke="#3A2E26" strokeWidth="1.1" />
                <path d="M-4.4 1 Q0 -4 4.4 1 Z" fill="#6B5038" stroke="#3A2E26" strokeWidth="1.1" />
              </g>
            </g>
          )}
        </g>
      )}
    </g>
  );
}
