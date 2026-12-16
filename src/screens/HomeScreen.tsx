import { useState } from "react";
import { GardenScene } from "../components/GardenScene";
import { TIME_OF_DAY_GREETINGS, useTimeOfDay } from "../state/useTimeOfDay";
import { getTreeById } from "../trees/registry";
import type { AppSettings, GardenProfile } from "../types/garden";

interface HomeScreenProps {
  profile: GardenProfile;
  settings: AppSettings;
}

export function HomeScreen({ profile, settings }: HomeScreenProps) {
  const timeOfDay = useTimeOfDay();
  const activeTree = getTreeById(profile.activeSpeciesId);

  const [selectedMinutes, setSelectedMinutes] = useState<number>(
    settings.defaultFocusMinutes || 25
  );
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState("35");
  const [isPreviewFocusing, setIsPreviewFocusing] = useState(false);

  const isPreset25 = selectedMinutes === 25 && !isCustomOpen;
  const isPreset50 = selectedMinutes === 50 && !isCustomOpen;
  const isCustomActive = isCustomOpen || (selectedMinutes !== 25 && selectedMinutes !== 50);

  function choosePreset(minutes: number) {
    setSelectedMinutes(minutes);
    setIsCustomOpen(false);
    setIsPreviewFocusing(false);
  }

  function applyCustomDuration(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(customDraft, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(180, Math.max(1, parsed));
      setSelectedMinutes(clamped);
      setCustomDraft(String(clamped));
    }
    setIsCustomOpen(false);
    setIsPreviewFocusing(false);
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
      }}
    >
      {/* Calm greeting & garden identity */}
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "3px" }}>
        <h1
          className="text-h1"
          style={{ fontSize: "clamp(22px, 2.8vw, 28px)" }}
        >
          {profile.gardenName}
        </h1>
        <p className="text-secondary" style={{ margin: 0, fontSize: "13.5px" }}>
          {TIME_OF_DAY_GREETINGS[timeOfDay]}
        </p>
      </div>

      {/* Layered Botanical Garden Illustration */}
      <GardenScene timeOfDay={timeOfDay} />

      {/* Quiet species caption */}
      <p
        className="text-caption"
        style={{
          margin: "-6px 0 0",
          color: "var(--ink-secondary)",
        }}
      >
        Young {activeTree.name} ·{" "}
        <span style={{ fontStyle: "italic" }}>{activeTree.latinName}</span>
      </p>

      {/* Timer Readout & Calm Controls */}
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
          style={{ fontSize: "clamp(38px, 5vw, 50px)" }}
        >
          {String(selectedMinutes).padStart(2, "0")}:00
        </div>

        {/* Duration choices: 25 / 50 / Custom */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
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
            onClick={() => {
              setCustomDraft(String(selectedMinutes));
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
            {isCustomActive && !isCustomOpen ? `${selectedMinutes} min` : "Custom"}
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

        {/* Single Clear Primary CTA */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", marginTop: "2px" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsPreviewFocusing((prev) => !prev)}
            style={{ minWidth: "176px", padding: "11px 28px", fontSize: "14.5px" }}
          >
            {isPreviewFocusing ? "Pause (preview)" : "Start focusing"}
          </button>

          {isPreviewFocusing && (
            <span className="text-caption">
              Timer countdown &amp; plant growth wire up in the next step.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
