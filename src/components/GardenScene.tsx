import type { GardenPlantRecord, TimeOfDay } from "../types/garden";
import { ShelfPlant } from "./ShelfPlant";
import { TreeGrowthRenderer } from "./TreeGrowthRenderer";

interface GardenSceneProps {
  timeOfDay: TimeOfDay;
  activeSpeciesId: string;
  growthProgress: number;
  isPaused?: boolean;
  shelfPlants?: GardenPlantRecord[];
}

interface ScenePalette {
  wall: string;
  wallShade: string;
  skyTop: string;
  skyBottom: string;
  horizonHill: string;
  celestialFill: string;
  beamFill: string;
  beamOpacity: number;
  frameWood: string;
  sillTop: string;
  sillFront: string;
  roomTintOpacity: number;
  isNight: boolean;
}

const SCENE_PALETTES: Record<TimeOfDay, ScenePalette> = {
  morning: {
    wall: "#F4EDE0",
    wallShade: "#EAE0CE",
    skyTop: "#F9EEDB",
    skyBottom: "#F4D7B6",
    horizonHill: "#DCC7AD",
    celestialFill: "#FCE8C8",
    beamFill: "#FCE4BE",
    beamOpacity: 0.42,
    frameWood: "#DFD1BC",
    sillTop: "#E8DAC3",
    sillFront: "#D4C0A3",
    roomTintOpacity: 0,
    isNight: false,
  },
  day: {
    wall: "#F3EFE5",
    wallShade: "#E8E2D4",
    skyTop: "#F6F3EA",
    skyBottom: "#E3EAD9",
    horizonHill: "#CCD6C2",
    celestialFill: "#FDF9ED",
    beamFill: "#FBF8EC",
    beamOpacity: 0.48,
    frameWood: "#DDD2BE",
    sillTop: "#EAE0CC",
    sillFront: "#D6C6AC",
    roomTintOpacity: 0,
    isNight: false,
  },
  evening: {
    wall: "#EFE3D6",
    wallShade: "#E4D2C1",
    skyTop: "#EFE0D1",
    skyBottom: "#DFB092",
    horizonHill: "#B89582",
    celestialFill: "#F2C693",
    beamFill: "#E9B694",
    beamOpacity: 0.36,
    frameWood: "#D4C1AE",
    sillTop: "#E2CFBC",
    sillFront: "#CBAE96",
    roomTintOpacity: 0.08,
    isNight: false,
  },
  night: {
    wall: "#EAE2D3",
    wallShade: "#DDD2BF",
    skyTop: "#222A23",
    skyBottom: "#313C32",
    horizonHill: "#1D241E",
    celestialFill: "#F2E7CF",
    beamFill: "#DFBA82",
    beamOpacity: 0.16,
    frameWood: "#CBBCA6",
    sillTop: "#DFD0B9",
    sillFront: "#C6B296",
    roomTintOpacity: 0.18,
    isNight: true,
  },
};

const SHELF_SLOTS: { x: number; y: number; scale: number }[] = [
  { x: 188, y: 259, scale: 0.96 },
  { x: 492, y: 258, scale: 1.0 },
  { x: 96, y: 260, scale: 0.88 },
  { x: 584, y: 260, scale: 0.9 },
];

export function GardenScene({
  timeOfDay,
  activeSpeciesId,
  growthProgress,
  isPaused = false,
  shelfPlants = [],
}: GardenSceneProps) {
  const p = SCENE_PALETTES[timeOfDay];
  const visibleShelf = shelfPlants.slice(0, SHELF_SLOTS.length);

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "min(660px, calc(40vh * 2.06))",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-warm)",
        overflow: "hidden",
        backgroundColor: p.wall,
        boxShadow: "var(--shadow-paper)",
      }}
    >
      <svg
        viewBox="0 0 680 330"
        width="100%"
        style={{
          display: "block",
          height: "auto",
        }}
        role="img"
        aria-label={`Garden scene in ${timeOfDay} light`}
      >
        <defs>
          <linearGradient id="dg-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.skyTop} />
            <stop offset="100%" stopColor={p.skyBottom} />
          </linearGradient>

          <linearGradient id="dg-beam-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.beamFill} stopOpacity={p.beamOpacity} />
            <stop offset="100%" stopColor={p.beamFill} stopOpacity="0" />
          </linearGradient>

          <radialGradient id="dg-lamp-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E6C28A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E6C28A" stopOpacity="0" />
          </radialGradient>

          <clipPath id="dg-window-panes">
            <rect x="148" y="28" width="384" height="224" rx="4" />
          </clipPath>
        </defs>

        {/* 1. Warm Plaster Wall */}
        <rect x="0" y="0" width="680" height="330" fill={p.wall} />
        <rect x="0" y="0" width="124" height="284" fill={p.wallShade} fillOpacity="0.45" />
        <rect x="556" y="0" width="124" height="284" fill={p.wallShade} fillOpacity="0.35" />

        <path
          d="M36 68 H92 M48 76 H76 M584 94 H642 M604 102 H632"
          stroke="#3A2E26"
          strokeOpacity="0.06"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* 2. Window Recess & Sky */}
        <rect
          x="136"
          y="18"
          width="408"
          height="242"
          rx="6"
          fill={p.frameWood}
          stroke="#3A2E26"
          strokeWidth="1.4"
        />

        <g clipPath="url(#dg-window-panes)">
          <rect x="148" y="28" width="384" height="224" fill="url(#dg-sky-grad)" />

          {p.isNight ? (
            <g>
              <circle cx="212" cy="64" r="1.3" fill="#EFE6D2" fillOpacity="0.7" />
              <circle cx="256" cy="88" r="1" fill="#EFE6D2" fillOpacity="0.55" />
              <circle cx="436" cy="58" r="1.4" fill="#EFE6D2" fillOpacity="0.75" />
              <circle cx="482" cy="96" r="1" fill="#EFE6D2" fillOpacity="0.5" />
              <circle cx="388" cy="74" r="1.1" fill="#EFE6D2" fillOpacity="0.55" />
              <path
                d="M466 64 A16 16 0 1 0 488 86 A13 13 0 1 1 466 64 Z"
                fill={p.celestialFill}
              />
            </g>
          ) : (
            <circle
              cx={timeOfDay === "morning" ? 236 : timeOfDay === "evening" ? 452 : 396}
              cy={timeOfDay === "day" ? 72 : 112}
              r={timeOfDay === "evening" ? 24 : 20}
              fill={p.celestialFill}
              fillOpacity="0.85"
            />
          )}

          <path
            d="M148 214 Q215 194 282 208 T418 202 T532 212 L532 252 L148 252 Z"
            fill={p.horizonHill}
            fillOpacity="0.55"
          />
          <path
            d="M148 228 Q242 216 340 225 T532 222 L532 252 L148 252 Z"
            fill={p.horizonHill}
            fillOpacity="0.8"
          />
        </g>

        {/* Window mullions */}
        <rect
          x="148"
          y="28"
          width="384"
          height="224"
          rx="4"
          fill="none"
          stroke="#3A2E26"
          strokeWidth="1.4"
        />
        <rect
          x="336"
          y="28"
          width="8"
          height="224"
          fill={p.frameWood}
          stroke="#3A2E26"
          strokeWidth="1.2"
        />
        <rect
          x="148"
          y="136"
          width="384"
          height="7"
          fill={p.frameWood}
          stroke="#3A2E26"
          strokeWidth="1.2"
        />

        {/* 3. Diagonal Light Shaft */}
        <g className={isPaused ? "" : "light-beam-breathe"}>
          <polygon
            points="154,32 336,32 528,282 246,282"
            fill="url(#dg-beam-grad)"
          />
        </g>

        {p.isNight && (
          <circle cx="340" cy="180" r="195" fill="url(#dg-lamp-glow)" />
        )}

        {/* 4. Wooden Windowsill & Desk Ledge */}
        <path
          d="M44 260 L636 260 L656 286 L24 286 Z"
          fill={p.sillTop}
          stroke="#3A2E26"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <rect
          x="24"
          y="286"
          width="632"
          height="20"
          rx="2"
          fill={p.sillFront}
          stroke="#3A2E26"
          strokeWidth="1.4"
        />
        <rect x="0" y="306" width="680" height="24" fill="#EFE8D8" />
        <path
          d="M72 271 H198 M462 272 H598 M124 295 H286 M404 296 H564"
          stroke="#7A624C"
          strokeOpacity="0.28"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* 5. Windowsill Shelf: Quiet desk props when empty, replaced gracefully as grown trees join */}
        {visibleShelf.length === 0 && (
          <g id="desk-left-prop">
            <ellipse cx="164" cy="276" rx="22" ry="3.5" fill="#3A2E26" fillOpacity="0.12" />
            <path
              d="M148 248 L180 248 L175 274 Q164 277 153 274 Z"
              fill="#EAE2D2"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M150 248 Q164 244 178 248 Q164 251 150 248 Z"
              fill="#694F3D"
              stroke="#3A2E26"
              strokeWidth="1.1"
            />
            <path
              d="M164 247 Q163 238 164 233"
              stroke="#244232"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M164 238 C164 233 171 230 175 231 C174 236 169 239 164 238 Z"
              fill="#7E9A82"
              stroke="#3A2E26"
              strokeWidth="1.1"
            />
            <path
              d="M164 240 C164 236 158 233 154 234 C155 238 159 241 164 240 Z"
              fill="#4D7349"
              stroke="#3A2E26"
              strokeWidth="1.1"
            />
            <ellipse cx="202" cy="275" rx="9" ry="5" fill="#C7BCAE" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
        )}

        {visibleShelf.length < 2 && (
          <g id="desk-right-prop">
            <path
              d="M494 268 L586 268 L596 277 L502 277 Z"
              fill="#7E9A82"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M502 277 L596 277 L596 282 L502 282 Z"
              fill="#FCF9F2"
              stroke="#3A2E26"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <ellipse cx="468" cy="276" rx="16" ry="3" fill="#3A2E26" fillOpacity="0.12" />
            <path
              d="M454 251 L482 251 L479 274 Q468 277 457 274 Z"
              fill="#FCF9F2"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M482 256 C490 256 490 267 480 268"
              fill="none"
              stroke="#3A2E26"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Grown Shelf Trees (up to 4 most recent completed plants) */}
        {visibleShelf.map((plant, idx) => {
          const slot = SHELF_SLOTS[idx];
          return (
            <ShelfPlant
              key={plant.id}
              speciesId={plant.speciesId}
              x={slot.x}
              y={slot.y}
              scale={slot.scale}
            />
          );
        })}

        {/* 6. Hero Growing Tree in Center Terracotta Pot */}
        <TreeGrowthRenderer
          speciesId={activeSpeciesId}
          progress={growthProgress}
          isPaused={isPaused}
        />

        {p.roomTintOpacity > 0 && (
          <rect
            x="0"
            y="0"
            width="680"
            height="330"
            fill={p.isNight ? "#3A2E26" : "#C86D51"}
            fillOpacity={p.roomTintOpacity}
            pointerEvents="none"
          />
        )}
      </svg>
    </div>
  );
}
