import { emit, listen } from "@tauri-apps/api/event";
import { useEffect, useState } from "react";
import { TreeGrowthRenderer } from "../components/TreeGrowthRenderer";
import { closeMiniMode } from "../services/tauriBridge";
import type { TimerPhase } from "../state/useTimerEngine";
import { getTreeById } from "../trees/registry";
import type { TimeOfDay } from "../types/garden";

export interface TimerSyncPayload {
  phase: TimerPhase;
  formattedTime: string;
  growthProgress: number;
  speciesId: string;
  timeOfDay: TimeOfDay;
  gardenName: string;
  reducedMotion: boolean;
}

const MINI_BACKDROPS: Record<TimeOfDay, { sky: string; sill: string }> = {
  morning: { sky: "#F9EEDB", sill: "#E8DAC3" },
  day: { sky: "#F3EFE5", sill: "#EAE0CC" },
  evening: { sky: "#EFE0D1", sill: "#E2CFBC" },
  night: { sky: "#263027", sill: "#DFD0B9" },
};

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function MiniModeScreen() {
  const [sync, setSync] = useState<TimerSyncPayload>({
    phase: "idle",
    formattedTime: "25:00",
    growthProgress: 0,
    speciesId: "mango",
    timeOfDay: "day",
    gardenName: "Sunny Sill",
    reducedMotion: false,
  });

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = sync.reducedMotion ? "true" : "false";
  }, [sync.reducedMotion]);

  useEffect(() => {
    if (!isTauriRuntime()) return;

    const unlistenPromise = listen<TimerSyncPayload>("deskgarden://timer-sync", (ev) => {
      setSync(ev.payload);
    });
    void emit("deskgarden://mini-ready");

    return () => {
      void unlistenPromise.then((fn) => fn());
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.code === "Space") {
        e.preventDefault();
        void handleToggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  async function handleToggle() {
    if (isTauriRuntime()) {
      await emit("deskgarden://mini-toggle");
    }
  }

  const tree = getTreeById(sync.speciesId);
  const backdrop = MINI_BACKDROPS[sync.timeOfDay];
  const isPaused = sync.phase === "paused" || sync.phase === "break_paused";

  let ctaLabel = "Start";
  if (sync.phase === "focusing" || sync.phase === "break") ctaLabel = "Pause";
  else if (isPaused) ctaLabel = "Resume";
  else if (sync.phase === "completed" || sync.phase === "break_done") ctaLabel = "Focus again";

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        backgroundColor: "var(--surface-paper)",
        border: "1px solid var(--border-warm)",
        borderRadius: "var(--radius-lg)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 12px 12px",
        overflow: "hidden",
      }}
    >
      {/* Draggable header bar */}
      <div
        data-tauri-drag-region
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "grab",
          paddingBottom: "4px",
        }}
      >
        <span
          data-tauri-drag-region
          className="text-caption"
          style={{
            color: "var(--ink-secondary)",
            fontWeight: 500,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: "156px",
          }}
        >
          {tree.name} · {sync.gardenName}
        </span>

        <button
          type="button"
          onClick={() => void closeMiniMode()}
          aria-label="Return to main window"
          title="Return to main window"
          style={{
            width: "22px",
            height: "22px",
            borderRadius: "6px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--ink-secondary)",
            fontSize: "14px",
          }}
        >
          ×
        </button>
      </div>

      {/* Live botanical plant frame */}
      <div
        style={{
          borderRadius: "10px",
          border: "1px solid var(--border-warm)",
          backgroundColor: backdrop.sky,
          overflow: "hidden",
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          viewBox="232 36 216 256"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={tree.name}
        >
          <rect x="220" y="256" width="240" height="44" fill={backdrop.sill} />
          <line x1="220" y1="256" x2="460" y2="256" stroke="#3A2E26" strokeWidth="1.2" />
          <TreeGrowthRenderer
            speciesId={sync.speciesId}
            progress={sync.growthProgress}
            isPaused={isPaused}
          />
        </svg>
      </div>

      {/* Time left + Pause/Resume */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "10px",
          gap: "8px",
        }}
      >
        <div className="text-timer-mini" data-testid="mini-timer">
          {sync.formattedTime}
        </div>
        <button
          type="button"
          className={
            sync.phase === "focusing" || sync.phase === "break"
              ? "btn btn-secondary"
              : "btn btn-primary"
          }
          onClick={() => void handleToggle()}
          style={{ padding: "7px 14px", fontSize: "13px" }}
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}
