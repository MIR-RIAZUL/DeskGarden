import { computeGrowthCurves } from "../state/growthMath";

interface TreeGrowthProps {
  progress: number;
  isPaused?: boolean;
}

/**
 * Continuous botanical growth SVG for Mango (Mangifera indica):
 * - 0%: fibrous mango stone peeking from soil
 * - 1..18%: tender stem + first asymmetrical copper-sage leaves
 * - 18..40%: woody stem thickens, lower left twig emerges
 * - 40..70%: asymmetrical scaffold branches spread + whorled lanceolate rosettes
 * - 70..94%: dense outer dome with copper-russet young leaf flushes
 * - 94..100%: cream-gold blossom panicles + hanging golden-blush mangoes
 */
export function MangoGrowthTree({ progress, isPaused = false }: TreeGrowthProps) {
  const c = computeGrowthCurves(progress);
  const swayClass = isPaused ? "sway-foliage sway-paused" : "sway-foliage";
  const swayAltClass = isPaused ? "sway-foliage-alt sway-paused" : "sway-foliage-alt";

  const saplingFade = Math.min(1, Math.max(0, (c.progress - 0.15) / 0.12));
  const cotyledonFade = c.sproutGrowth * (1 - Math.min(1, Math.max(0, (c.progress - 0.24) / 0.14)));
  const crownRiseY = (1 - c.trunkHeightScale) * 78;

  return (
    <g id="hero-mango-tree">
      {/* Grounded shadow beneath pot */}
      <ellipse cx="340" cy="279" rx="54" ry="7.5" fill="#3A2E26" fillOpacity="0.16" />

      {/* Terracotta saucer */}
      <path
        d="M294 274 Q340 280 386 274 L382 280 Q340 285 298 280 Z"
        fill="#B65E43"
        stroke="#3A2E26"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Terracotta pot */}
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
        d="M307 227 L315 268"
        stroke="#DF8E73"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M294 210 Q340 207 386 210 L384 222 Q340 225 296 222 Z"
        fill="#D3785B"
        stroke="#3A2E26"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Organic soil mound */}
      <path
        d="M302 211 Q340 198 378 211 Q340 215 302 211 Z"
        fill="#594232"
        stroke="#3A2E26"
        strokeWidth="1.3"
      />
      <ellipse cx="321" cy="208" rx="4" ry="1.8" fill="#73875E" />
      <ellipse cx="358" cy="209" rx="3.2" ry="1.5" fill="#7B624E" />

      {/* Stage 0: Mango Seed nestled in soil */}
      {c.seedVisibility > 0.01 && (
        <g opacity={c.seedVisibility}>
          <path
            d="M331 208 C331 199 341 196 348 201 C351 204 350 209 345 210 C339 211 332 211 331 208 Z"
            fill="#A68763"
            stroke="#3A2E26"
            strokeWidth="1.25"
          />
          <path
            d="M335 205 Q341 202 346 205"
            stroke="#6E553B"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Stage 1: Tender Sprout (0.5% -> 22%, fading naturally into woody sapling) */}
      {c.sproutGrowth > 0.01 && cotyledonFade > 0.02 && (
        <g
          opacity={cotyledonFade}
          transform={`translate(340, 208) scale(${0.4 + 0.6 * c.sproutGrowth}, ${c.sproutGrowth}) translate(-340, -208)`}
        >
          <path
            d="M340 208 Q339 190 341 174"
            stroke="#486E43"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <g className={swayClass}>
            <path
              d="M341 178 C333 171 324 170 318 175 C324 181 333 182 341 178 Z"
              fill="#7E9A82"
              stroke="#3A2E26"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M341 176 C348 167 358 165 365 170 C359 177 350 179 341 176 Z"
              fill="#AC6947"
              stroke="#3A2E26"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* Stage 2..5: Continuous Woody Trunk, Branches, Canopy & Fruit */}
      {saplingFade > 0.01 && (
        <g opacity={saplingFade}>
          {/* Trunk scales smoothly in thickness & height from soil collar (341, 209) */}
          <g
            transform={`translate(341, 209) scale(${c.trunkThickness}, ${c.trunkHeightScale}) translate(-341, -209)`}
          >
            <path
              d="M333 209 C334 192 335 170 338 148 C339 139 341 130 343 122 L349 124 C347 135 346 146 345 157 C345 176 346 194 348 209 Z"
              fill="#695240"
              stroke="#3A2E26"
              strokeWidth={1.5 / Math.max(0.55, c.trunkThickness)}
              strokeLinejoin="round"
            />
            <path
              d="M338 202 C338 188 339 175 340 163 M343 195 C343 181 344 172 344 166"
              stroke="#3E2E22"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeOpacity="0.7"
            />
          </g>

          {/* Left spreading branch (emerges ~25% -> 62%) */}
          {c.leftBranchSpread > 0.01 && (
            <g
              opacity={Math.min(1, c.leftBranchSpread * 1.4)}
              transform={`translate(338, 162) scale(${c.leftBranchSpread}) translate(-338, -162)`}
            >
              <path
                d="M337 166 C324 156 310 147 297 141 L299 136 C313 142 327 150 339 158 Z"
                fill="#695240"
                stroke="#3A2E26"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Right ascending branch (emerges slightly later ~33% -> 72% for uneven realism) */}
          {c.rightBranchSpread > 0.01 && (
            <g
              opacity={Math.min(1, c.rightBranchSpread * 1.4)}
              transform={`translate(344, 146) scale(${c.rightBranchSpread}) translate(-344, -146)`}
            >
              <path
                d="M344 150 C357 140 371 131 386 126 L384 121 C370 126 355 134 345 143 Z"
                fill="#695240"
                stroke="#3A2E26"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Upper central leader forks (40% -> 84%) */}
          {c.crownFill > 0.01 && (
            <g
              opacity={Math.min(1, c.crownFill * 1.4)}
              transform={`translate(345, 125) scale(${0.35 + 0.65 * c.crownFill}) translate(-345, -125)`}
            >
              <path
                d="M344 126 C341 114 337 104 334 95 L339 94 C343 103 347 113 348 124 Z"
                fill="#715946"
                stroke="#3A2E26"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path
                d="M347 123 C353 113 360 106 367 100 L363 97 C356 103 350 110 345 119 Z"
                fill="#715946"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Back-layer shaded lanceolate leaves (fill out 64% -> 94%) */}
          {c.outerCanopyFill > 0.02 && (
            <g className={swayAltClass} opacity={c.outerCanopyFill}>
              <path
                d="M300 139 C283 130 264 134 252 146 C269 149 287 146 300 139 Z"
                fill="#244232"
                stroke="#3A2E26"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M301 137 C295 118 282 106 268 103 C275 119 287 131 301 137 Z"
                fill="#2B4E39"
                stroke="#3A2E26"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M337 96 C324 78 308 72 296 77 C307 90 322 97 337 96 Z"
                fill="#244232"
                stroke="#3A2E26"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M364 100 C376 81 392 75 405 80 C395 93 380 100 364 100 Z"
                fill="#2B4E39"
                stroke="#3A2E26"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M384 123 C402 114 420 118 432 129 C415 132 397 130 384 123 Z"
                fill="#244232"
                stroke="#3A2E26"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Left Branch Whorled Terminal Rosette */}
          {c.leftBranchSpread > 0.15 && (
            <g
              className={swayClass}
              opacity={Math.min(1, c.leftBranchSpread * 1.15)}
              transform={`translate(298, 139) scale(${0.3 + 0.7 * c.leftBranchSpread}) translate(-298, -139)`}
            >
              <path
                d="M298 140 C282 148 271 164 268 181 C284 172 294 157 298 140 Z"
                fill="#355E40"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M296 143 C286 154 277 166 271 177"
                stroke="#92AC84"
                strokeWidth="0.9"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
              <path
                d="M297 138 C278 138 261 148 250 162 C268 161 285 151 297 138 Z"
                fill="#4A734D"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M294 140 C278 145 264 152 254 160"
                stroke="#A8BE98"
                strokeWidth="0.9"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <path
                d="M300 137 C295 121 301 103 313 92 C317 109 312 126 300 137 Z"
                fill="#64875E"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M299 138 C286 125 274 119 262 121 C271 132 285 138 299 138 Z"
                fill="#AC6947"
                stroke="#3A2E26"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Central Upper Crown Rosettes (ride the growing trunk tip smoothly) */}
          <g
            className={swayAltClass}
            transform={`translate(0, ${crownRiseY.toFixed(1)}) translate(341, 126) scale(${0.35 + 0.65 * Math.max(c.crownFill, saplingFade * 0.45)}) translate(-341, -126)`}
          >
            <path
              d="M336 96 C320 99 304 111 297 125 C314 121 328 110 336 96 Z"
              fill="#355E40"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M338 95 C334 75 341 56 351 44 C355 62 350 81 338 95 Z"
              fill="#5B8057"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M339 92 C341 75 345 61 350 48"
              stroke="#B4C8A5"
              strokeWidth="0.95"
              strokeLinecap="round"
              strokeOpacity="0.75"
            />
            <path
              d="M341 96 C348 79 361 66 376 62 C370 78 357 90 341 96 Z"
              fill="#3E6845"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M337 94 C327 77 324 62 327 49 C337 61 341 77 337 94 Z"
              fill="#BA7650"
              stroke="#3A2E26"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {c.crownFill > 0.2 && (
              <g opacity={c.crownFill}>
                <path
                  d="M364 99 C362 117 368 134 377 146 C379 128 374 112 364 99 Z"
                  fill="#2D5239"
                  stroke="#3A2E26"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d="M365 99 C380 96 396 101 408 111 C392 114 377 109 365 99 Z"
                  fill="#6E9065"
                  stroke="#3A2E26"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </g>
            )}
          </g>

          {/* Right Spreading Branch Rosette */}
          {c.rightBranchSpread > 0.15 && (
            <g
              className={swayClass}
              opacity={Math.min(1, c.rightBranchSpread * 1.15)}
              transform={`translate(385, 123) scale(${0.3 + 0.7 * c.rightBranchSpread}) translate(-385, -123)`}
            >
              <path
                d="M385 124 C394 139 396 156 392 173 C382 158 379 141 385 124 Z"
                fill="#355E40"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M385 123 C404 123 422 132 434 146 C416 146 398 137 385 123 Z"
                fill="#557A52"
                stroke="#3A2E26"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M384 122 C394 108 408 101 422 101 C414 114 400 121 384 122 Z"
                fill="#B3704C"
                stroke="#3A2E26"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path
                d="M383 123 C372 133 360 144 352 157 C367 151 378 139 383 123 Z"
                fill="#4A734D"
                stroke="#3A2E26"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Stage 5 (88% -> 100%): Mango Blossoms & Hanging Golden-Blush Mangoes */}
          {c.bloomFruitScale > 0.02 && (
            <g
              className={swayClass}
              opacity={c.bloomFruitScale}
              transform={`translate(340, 125) scale(${0.5 + 0.5 * c.bloomFruitScale}) translate(-340, -125)`}
            >
              {/* Delicate cream-gold mango panicle at apex */}
              <path
                d="M352 60 L356 43 M354 51 L361 48 M353 55 L347 52"
                stroke="#8A7648"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <circle cx="356" cy="43" r="1.8" fill="#F2DEC0" stroke="#3A2E26" strokeWidth="0.6" />
              <circle cx="361" cy="48" r="1.6" fill="#E8C27A" stroke="#3A2E26" strokeWidth="0.6" />
              <circle cx="347" cy="52" r="1.6" fill="#F2DEC0" stroke="#3A2E26" strokeWidth="0.6" />

              {/* Left hanging teardrop mango */}
              <path d="M291 144 L289 156" stroke="#594232" strokeWidth="1.1" strokeLinecap="round" />
              <path
                d="M289 155 C282 156 279 164 282 171 C285 176 291 177 294 172 C297 167 295 156 289 155 Z"
                fill="#D99B38"
                stroke="#3A2E26"
                strokeWidth="1.15"
              />
              <path
                d="M284 159 C282 163 283 168 286 171"
                stroke="#C86D51"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />

              {/* Center-right hanging mango */}
              <path d="M366 105 L368 117" stroke="#594232" strokeWidth="1.1" strokeLinecap="round" />
              <path
                d="M368 116 C361 117 359 125 362 132 C365 137 371 137 374 132 C377 126 374 117 368 116 Z"
                fill="#DEAA42"
                stroke="#3A2E26"
                strokeWidth="1.15"
              />
              <path
                d="M371 120 C373 124 372 128 370 131"
                stroke="#C86D51"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.55"
              />

              {/* Outer-right small mango */}
              <path d="M402 126 L404 136" stroke="#594232" strokeWidth="1" strokeLinecap="round" />
              <path
                d="M404 135 C398 136 396 143 399 149 C401 153 406 153 409 149 C411 144 409 136 404 135 Z"
                fill="#D99B38"
                stroke="#3A2E26"
                strokeWidth="1.1"
              />
            </g>
          )}
        </g>
      )}
    </g>
  );
}
