import { useEffect, useState } from "react";
import { GardenScene } from "../components/GardenScene";
import { NextUnlockProgress } from "../components/NextUnlockProgress";
import { treeOfTheDay } from "../state/edgeFeatures";
import { computeGrowthCurves } from "../state/growthMath";
import { TIME_OF_DAY_GREETINGS } from "../state/useTimeOfDay";
import type { TimerPhase } from "../state/useTimerEngine";
import { getTreeById } from "../trees/registry";
import type {
  AppSettings,
  GardenPlantRecord,
  GardenProfile,
  GardenStats,
  TimeOfDay,
} from "../types/garden";

export interface TimerController {
  phase: TimerPhase;
  focusMinutes: number;
  formattedTime: string;
  growthProgress: number;
  setFocusMinutes: (minutes: number) => void;
  startFocus: () => void;
  pause: () => void;
  resume: () => void;
  endFocusEarly: () => Promise<void>;
  startBreak: () => void;
  resetToIdle: () => void;
}

interface HomeScreenProps {
  profile: GardenProfile;
  settings: AppSettings;
  stats: GardenStats;
  shelfPlants: GardenPlantRecord[];
  timeOfDay: TimeOfDay;
  timer: TimerController;
  justUnlockedNames: string[];
  onClearJustUnlocked: () => void;
  onChangeDefaultFocusMinutes: (minutes: number) => void;
}

export function HomeScreen({
  profile,
  settings,
  stats,
  shelfPlants,
  timeOfDay,
  timer,
  justUnlockedNames,
  onClearJustUnlocked,
  onChangeDefaultFocusMinutes,
}: HomeScreenProps) {
  const activeTree = getTreeById(profile.activeSpeciesId);

  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState(String(timer.focusMinutes || 25));
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  // Focus intention: what this session is for. Kept on-device only
  // (localStorage for now; a SQLite column can replace this later).
  const [intention, setIntention] = useState<string>(() => {
    try { return window.localStorage.getItem("deskgarden.focusIntention") ?? ""; } catch { return ""; }
  });
  function updateIntention(value: string) {
    setIntention(value);
    try { window.localStorage.setItem("deskgarden.focusIntention", value); } catch { /* private mode */ }
  }
  const dailyTree = treeOfTheDay();

  useEffect(() => {
    if (!confirmEndOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmEndOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmEndOpen]);

  const isRunningOrPaused =
    timer.phase === "focusing" ||
    timer.phase === "paused" ||
    timer.phase === "break" ||
    timer.phase === "break_paused";

  const isPostSession =
    timer.phase === "completed" ||
    timer.phase === "break" ||
    timer.phase === "break_paused" ||
    timer.phase === "break_done";

  const displayedShelf = isPostSession ? shelfPlants.slice(1) : shelfPlants;

  const growth = computeGrowthCurves(timer.growthProgress);
  const todayMinutes = Math.floor(stats.todaySeconds / 60);

  const isPreset25 = timer.focusMinutes === 25 && !isCustomOpen;
  const isPreset50 = timer.focusMinutes === 50 && !isCustomOpen;
  const isCustomActive =
    isCustomOpen || (timer.focusMinutes !== 25 && timer.focusMinutes !== 50);

  function choosePreset(minutes: number) {
    onClearJustUnlocked();
    setIsCustomOpen(false);
    timer.setFocusMinutes(minutes);
    onChangeDefaultFocusMinutes(minutes);
  }

  function applyCustomDuration(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(customDraft, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(180, Math.max(1, parsed));
      onClearJustUnlocked();
      setCustomDraft(String(clamped));
      timer.setFocusMinutes(clamped);
      onChangeDefaultFocusMinutes(clamped);
    }
    setIsCustomOpen(false);
  }

  let stageCaption = `${activeTree.name} · ${growth.stageLabel}`;
  if (timer.phase === "idle") {
    stageCaption = `${activeTree.name} · Seed ready to plant`;
  } else if (timer.phase === "focusing") {
    stageCaption = `${activeTree.name} · ${growth.stageLabel} (${Math.round(
      timer.growthProgress * 100
    )}%)`;
  } else if (timer.phase === "paused") {
    stageCaption = `${activeTree.name} · Paused at ${growth.stageLabel}`;
  } else if (timer.phase === "kept_early") {
    stageCaption = `${activeTree.name} · Kept as it is`;
  } else if (timer.phase === "completed") {
    stageCaption = `${activeTree.name} · ${growth.stageLabel}`;
  } else if (timer.phase === "break" || timer.phase === "break_paused") {
    stageCaption =
      timer.phase === "break_paused" ? "Break paused" : "Quiet break — step away for a moment";
  } else if (timer.phase === "break_done") {
    stageCaption = "Break complete — ready when you are";
  }

  return (
    <div
      className="screen-enter"
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        paddingBlock: "2px",
        position: "relative",
        width: "100%",
        maxWidth: "880px",
        marginInline: "auto",
      }}
    >
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "3px" }}>
        <h1 className="text-h1" style={{ fontSize: "clamp(22px, 2.8vw, 28px)" }}>
          {profile.gardenName}
        </h1>
        <p className="text-secondary" style={{ margin: 0, fontSize: "13.5px" }}>
          {TIME_OF_DAY_GREETINGS[timeOfDay]}
        </p>
      </div>

      <GardenScene
        timeOfDay={timeOfDay}
        activeSpeciesId={profile.activeSpeciesId}
        growthProgress={timer.growthProgress}
        isPaused={timer.phase === "paused" || timer.phase === "break_paused"}
        shelfPlants={displayedShelf}
      />

      <p
        className="text-caption"
        data-testid="stage-caption"
        aria-live="polite"
        style={{
          margin: "-6px 0 0",
          color: "var(--ink-secondary)",
        }}
      >
        {stageCaption} · <span style={{ fontStyle: "italic" }}>{activeTree.latinName}</span>
      </p>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <div
          className="text-timer"
          data-testid="timer-display"
          aria-label={`Time remaining ${timer.formattedTime}`}
          style={{ fontSize: "clamp(38px, 5vw, 50px)" }}
        >
          {timer.formattedTime}
        </div>

        {(timer.phase === "idle" || timer.phase === "kept_early") && (
          <label style={{ display: "flex", flexDirection: "column", gap: "5px", width: "min(420px, 92vw)", textAlign: "left" }}>
            <span className="text-caption" style={{ fontWeight: 600, color: "var(--ink-secondary)" }}>
              What are you focusing on? <span style={{ fontWeight: 400 }}>(optional)</span>
            </span>
            <input
              className="paper-input intention-input"
              type="text"
              value={intention}
              maxLength={80}
              onChange={(e) => updateIntention(e.target.value)}
              placeholder="e.g. Finish the history chapter"
              aria-label="What are you focusing on?"
              style={{ padding: "8px 12px", fontSize: "13.5px", textAlign: "center" }}
            />
          </label>
        )}

        {isRunningOrPaused && intention.trim() && (
          <p className="text-caption" style={{ margin: 0, color: "var(--green-deep)", fontWeight: 600 }}>
            Focusing on: {intention.trim()}
          </p>
        )}

        {(timer.phase === "focusing" || timer.phase === "paused") && (
          <div className="growth-progress" aria-label={`Growth ${Math.round(timer.growthProgress * 100)} percent, ${growth.stageLabel}`}>
            <div className="progress-track" role="progressbar" aria-valuenow={Math.round(timer.growthProgress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${Math.round(timer.growthProgress * 100)}%` }} />
              {[18, 40, 70, 92].map((mark) => (
                <span key={mark} className="progress-marker" style={{ left: `${mark}%` }} aria-hidden="true" />
              ))}
            </div>
            <div className="growth-stage-labels" aria-hidden="true">
              <span>Seed</span><span>Sprout</span><span>Sapling</span><span>Young</span><span>Mature</span><span>Bloom</span>
            </div>
          </div>
        )}

        {!isRunningOrPaused && timer.phase !== "completed" && timer.phase !== "break_done" && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
              role="group"
              aria-label="Focus duration"
            >
              <button
                type="button"
                aria-pressed={isPreset25}
                onClick={() => choosePreset(25)}
                style={{
                  padding: "5px 14px",
                  borderRadius: "var(--radius-pill)",
                  fontSize: "13px",
                  fontWeight: isPreset25 ? 600 : 500,
                  border: isPreset25
                    ? "1px solid var(--green-deep)"
                    : "1px solid var(--border-warm)",
                  backgroundColor: isPreset25 ? "var(--sage-wash)" : "var(--surface-paper)",
                  color: isPreset25 ? "var(--green-deep)" : "var(--ink-secondary)",
                }}
              >
                25 min
              </button>

              <button
                type="button"
                aria-pressed={isPreset50}
                onClick={() => choosePreset(50)}
                style={{
                  padding: "5px 14px",
                  borderRadius: "var(--radius-pill)",
                  fontSize: "13px",
                  fontWeight: isPreset50 ? 600 : 500,
                  border: isPreset50
                    ? "1px solid var(--green-deep)"
                    : "1px solid var(--border-warm)",
                  backgroundColor: isPreset50 ? "var(--sage-wash)" : "var(--surface-paper)",
                  color: isPreset50 ? "var(--green-deep)" : "var(--ink-secondary)",
                }}
              >
                50 min
              </button>

              <button
                type="button"
                aria-pressed={isCustomActive}
                onClick={() => {
                  setCustomDraft(String(timer.focusMinutes));
                  setIsCustomOpen((open) => !open);
                }}
                style={{
                  padding: "5px 14px",
                  borderRadius: "var(--radius-pill)",
                  fontSize: "13px",
                  fontWeight: isCustomActive ? 600 : 500,
                  border: isCustomActive
                    ? "1px solid var(--green-deep)"
                    : "1px solid var(--border-warm)",
                  backgroundColor: isCustomActive ? "var(--sage-wash)" : "var(--surface-paper)",
                  color: isCustomActive ? "var(--green-deep)" : "var(--ink-secondary)",
                }}
              >
                {isCustomActive && !isCustomOpen ? `${timer.focusMinutes} min` : "Custom"}
              </button>
            </div>

            {isCustomOpen && (
              <form
                onSubmit={applyCustomDuration}
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  className="paper-input"
                  type="number"
                  min={1}
                  max={180}
                  value={customDraft}
                  onChange={(e) => setCustomDraft(e.target.value)}
                  aria-label="Custom focus minutes"
                  style={{ width: "86px", padding: "5px 10px", fontSize: "13px" }}
                  autoFocus
                />
                <span className="text-caption">min</span>
                <button
                  type="submit"
                  className="btn btn-secondary"
                  style={{ padding: "5px 12px", fontSize: "13px" }}
                >
                  Set
                </button>
              </form>
            )}
          </>
        )}

        {(timer.phase === "idle" || timer.phase === "kept_early") && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClearJustUnlocked();
                setIsCustomOpen(false);
                timer.startFocus();
              }}
              style={{ minWidth: "176px", padding: "11px 28px", fontSize: "14.5px" }}
            >
              Start focusing
            </button>
            <span className="text-caption">
              Today: {todayMinutes} min · {stats.todaySessions}{" "}
              {stats.todaySessions === 1 ? "session" : "sessions"}
            </span>
          </div>
        )}

        {timer.phase === "focusing" && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={timer.pause}
              style={{ minWidth: "136px", padding: "10px 24px" }}
            >
              Pause
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmEndOpen(true)}
            >
              Reset
            </button>
          </div>
        )}

        {timer.phase === "paused" && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={timer.resume}
              style={{ minWidth: "136px", padding: "10px 24px" }}
            >
              Resume
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmEndOpen(true)}
            >
              Reset
            </button>
          </div>
        )}

        {timer.phase === "completed" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                type="button"
                className="btn btn-terracotta"
                onClick={timer.startBreak}
              >
                Take {settings.breakMinutes}m break
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onClearJustUnlocked();
                  timer.resetToIdle();
                }}
              >
                Focus again
              </button>
            </div>
            {justUnlockedNames.length > 0 && (
              <span className="text-caption" style={{ color: "var(--green-deep)", fontWeight: 500 }}>
                Unlocked in Collection: {justUnlockedNames.join(", ")}
              </span>
            )}
          </div>
        )}

        {(timer.phase === "break" || timer.phase === "break_paused") && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={timer.phase === "break" ? timer.pause : timer.resume}
            >
              {timer.phase === "break" ? "Pause break" : "Resume break"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={timer.resetToIdle}
            >
              Skip break
            </button>
          </div>
        )}

        {timer.phase === "break_done" && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={timer.resetToIdle}
            style={{ minWidth: "176px", padding: "11px 28px" }}
          >
            Focus again
          </button>
        )}
      </div>

      {(timer.phase === "idle" || timer.phase === "kept_early") && (
        <div className="home-edge-row">
          <NextUnlockProgress totalSeconds={stats.totalSeconds} compact />
          <p className="text-caption" style={{ margin: 0, textAlign: "center", maxWidth: "560px" }}>
            <strong style={{ color: "var(--green-deep)" }}>Tree of the day — {dailyTree.name}</strong>
            {dailyTree.banglaName ? ` (${dailyTree.banglaName})` : ""}: {dailyTree.fact}
          </p>
        </div>
      )}

      {confirmEndOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-session-title"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(58, 46, 38, 0.24)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            zIndex: 50,
          }}
        >
          <div
            className="paper-card"
            style={{
              width: "100%",
              maxWidth: "360px",
              padding: "24px",
              boxShadow: "var(--shadow-floating)",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <h2 id="end-session-title" className="text-h2">
              End this session?
            </h2>
            <p className="text-secondary" style={{ margin: 0 }}>
              Your plant will stay as it is.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setConfirmEndOpen(false)}
              >
                Keep focusing
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setConfirmEndOpen(false);
                  void timer.endFocusEarly();
                }}
              >
                End session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
