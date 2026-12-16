/**
 * Hand-crafted botanical SVG illustration of a young Mango tree (Mangifera indica)
 * in a terracotta pot.
 *
 * Species characteristics preserved:
 * - Slightly flared root collar & dark grey-brown fissured bark (#5E493A)
 * - Asymmetrical low-branching woody scaffold (3 uneven limbs)
 * - Whorled terminal rosettes of long drooping lanceolate leaves with visible midribs
 * - Characteristic copper-russet young leaf flushes (#AC6947) at newest shoots
 */
export function MangoYoungTree() {
  return (
    <g id="hero-mango-tree">
      {/* Grounded shadow beneath pot on wooden sill */}
      <ellipse cx="340" cy="279" rx="54" ry="7.5" fill="#3A2E26" fillOpacity="0.16" />

      {/* Terracotta saucer */}
      <path
        d="M294 274 Q340 280 386 274 L382 280 Q340 285 298 280 Z"
        fill="#B65E43"
        stroke="#3A2E26"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Terracotta pot body with hand-thrown shading */}
      <path
        d="M300 220 L380 220 L370 274 Q340 279 310 274 Z"
        fill="#C86D51"
        stroke="#3A2E26"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right-side warm clay shading */}
      <path
        d="M352 221 L378 221 L369 273 Q357 276 347 276 Z"
        fill="#B55B40"
        fillOpacity="0.55"
      />
      {/* Left subtle paper highlight */}
      <path
        d="M307 227 L315 268"
        stroke="#DF8E73"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />

      {/* Terracotta pot rim */}
      <path
        d="M294 210 Q340 207 386 210 L384 222 Q340 225 296 222 Z"
        fill="#D3785B"
        stroke="#3A2E26"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Rich organic soil mound + tiny pebbles/moss */}
      <path
        d="M302 211 Q340 198 378 211 Q340 215 302 211 Z"
        fill="#594232"
        stroke="#3A2E26"
        strokeWidth="1.3"
      />
      <ellipse cx="321" cy="208" rx="4" ry="1.8" fill="#73875E" />
      <ellipse cx="358" cy="209" rx="3.2" ry="1.5" fill="#7B624E" />
      <circle cx="329" cy="210" r="1.3" fill="#3A2E26" fillOpacity="0.45" />
      <circle cx="350" cy="207" r="1.1" fill="#3A2E26" fillOpacity="0.45" />

      {/* Woody trunk & uneven primary scaffold branches */}
      <g id="mango-trunk">
        {/* Main trunk rising from flared root collar */}
        <path
          d="M333 209 C334 192 335 170 338 148 C339 139 341 130 343 122 L349 124 C347 135 346 146 345 157 C345 176 346 194 348 209 Z"
          fill="#695240"
          stroke="#3A2E26"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Bark grain lines */}
        <path
          d="M338 202 C338 188 339 175 340 163 M343 195 C343 181 344 172 344 166"
          stroke="#3E2E22"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />

        {/* Left lower spreading branch */}
        <path
          d="M337 166 C324 156 310 147 297 141 L299 136 C313 142 327 150 339 158 Z"
          fill="#695240"
          stroke="#3A2E26"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Right ascending branch */}
        <path
          d="M344 150 C357 140 371 131 386 126 L384 121 C370 126 355 134 345 143 Z"
          fill="#695240"
          stroke="#3A2E26"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Upper central leader fork */}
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

      {/* Back-layer shaded lanceolate leaves (depth) */}
      <g className="sway-foliage-alt">
        {/* Behind left rosette */}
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
        {/* Behind crown */}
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
        {/* Behind right rosette */}
        <path
          d="M384 123 C402 114 420 118 432 129 C415 132 397 130 384 123 Z"
          fill="#244232"
          stroke="#3A2E26"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Left Branch Whorled Terminal Rosette */}
      <g className="sway-foliage">
        {/* Drooping lower lanceolate leaf */}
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

        {/* Arching horizontal left leaf */}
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

        {/* Upper ascending sage leaf */}
        <path
          d="M300 137 C295 121 301 103 313 92 C317 109 312 126 300 137 Z"
          fill="#64875E"
          stroke="#3A2E26"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M301 134 C303 119 307 107 312 96"
          stroke="#B8CCA8"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />

        {/* Young copper-russet flush leaf (Mangifera signature) */}
        <path
          d="M299 138 C286 125 274 119 262 121 C271 132 285 138 299 138 Z"
          fill="#AC6947"
          stroke="#3A2E26"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </g>

      {/* Upper Central Crown Rosettes */}
      <g className="sway-foliage-alt">
        {/* Left-upper drooping leaf */}
        <path
          d="M336 96 C320 99 304 111 297 125 C314 121 328 110 336 96 Z"
          fill="#355E40"
          stroke="#3A2E26"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M334 98 C321 105 309 113 301 122"
          stroke="#92AC84"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />

        {/* Tall central crown lanceolate leaf */}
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

        {/* Crown right-leaning leaf */}
        <path
          d="M341 96 C348 79 361 66 376 62 C370 78 357 90 341 96 Z"
          fill="#3E6845"
          stroke="#3A2E26"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M343 94 C353 81 363 72 372 65"
          stroke="#9BB58E"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />

        {/* Fresh copper-tan young shoot at very apex */}
        <path
          d="M337 94 C327 77 324 62 327 49 C337 61 341 77 337 94 Z"
          fill="#BA7650"
          stroke="#3A2E26"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M336 91 C332 76 329 63 328 53"
          stroke="#E0B190"
          strokeWidth="0.85"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />

        {/* Right upper fork leaves */}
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

      {/* Right Spreading Branch Rosette */}
      <g className="sway-foliage">
        {/* Hanging lower right leaf */}
        <path
          d="M385 124 C394 139 396 156 392 173 C382 158 379 141 385 124 Z"
          fill="#355E40"
          stroke="#3A2E26"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M385 127 C389 141 391 154 391 168"
          stroke="#92AC84"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />

        {/* Sweeping outward right leaf */}
        <path
          d="M385 123 C404 123 422 132 434 146 C416 146 398 137 385 123 Z"
          fill="#557A52"
          stroke="#3A2E26"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M388 125 C404 129 418 136 429 143"
          stroke="#AEC49E"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />

        {/* Upper right copper-flush tip */}
        <path
          d="M384 122 C394 108 408 101 422 101 C414 114 400 121 384 122 Z"
          fill="#B3704C"
          stroke="#3A2E26"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Inner crossing sage leaf */}
        <path
          d="M383 123 C372 133 360 144 352 157 C367 151 378 139 383 123 Z"
          fill="#4A734D"
          stroke="#3A2E26"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}
