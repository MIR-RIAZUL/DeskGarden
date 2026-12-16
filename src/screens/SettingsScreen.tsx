import { useEffect, useState } from "react";
import { playCompletionChime } from "../services/audioChimes";
import type { AppSettings } from "../types/garden";

interface SettingsScreenProps {
  settings: AppSettings;
  dbPath: string;
  onUpdateSettings: (next: AppSettings) => Promise<void>;
  onResetAllData: () => Promise<void>;
}

const FOCUS_PRESETS = [25, 50];
const BREAK_PRESETS = [5, 10, 15];

export function SettingsScreen({
  settings,
  dbPath,
  onUpdateSettings,
  onResetAllData,
}: SettingsScreenProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [customFocusDraft, setCustomFocusDraft] = useState(String(settings.defaultFocusMinutes));
  const [customBreakDraft, setCustomBreakDraft] = useState(String(settings.breakMinutes));
  const [editingFocus, setEditingFocus] = useState(false);
  const [editingBreak, setEditingBreak] = useState(false);

  useEffect(() => {
    if (!confirmResetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmResetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmResetOpen]);

  function toggle<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    void onUpdateSettings({ ...settings, [key]: value });
  }

  function applyCustomFocus(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(customFocusDraft, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(180, Math.max(1, parsed));
      setCustomFocusDraft(String(clamped));
      toggle("defaultFocusMinutes", clamped);
    }
    setEditingFocus(false);
  }

  function applyCustomBreak(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(customBreakDraft, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(30, Math.max(1, parsed));
      setCustomBreakDraft(String(clamped));
      toggle("breakMinutes", clamped);
    }
    setEditingBreak(false);
  }

  async function handleConfirmReset() {
    if (resetting) return;
    setResetting(true);
    try {
      await onResetAllData();
      setConfirmResetOpen(false);
    } finally {
      setResetting(false);
    }
  }

  return (
    <div
      className="screen-enter"
      style={{
        width: "100%",
        maxWidth: "580px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "22px",
      }}
    >
      <div>
        <h1 className="text-h1">Settings</h1>
        <p className="text-secondary" style={{ margin: "4px 0 0" }}>
          Simple preferences saved locally on this PC.
        </p>
      </div>

      <section
        className="paper-card"
        style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {/* Default focus length */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 className="text-h3">Default focus length</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Starting duration when you open DeskGarden.
            </p>
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
            {FOCUS_PRESETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => {
                  setEditingFocus(false);
                  toggle("defaultFocusMinutes", mins);
                }}
                style={{
                  padding: "6px 12px",
                  borderRadius: "var(--radius-pill)",
                  fontSize: "13px",
                  fontWeight: settings.defaultFocusMinutes === mins ? 600 : 500,
                  border:
                    settings.defaultFocusMinutes === mins
                      ? "1px solid var(--green-deep)"
                      : "1px solid var(--border-warm)",
                  backgroundColor:
                    settings.defaultFocusMinutes === mins
                      ? "var(--sage-wash)"
                      : "var(--surface-paper)",
                  color:
                    settings.defaultFocusMinutes === mins
                      ? "var(--green-deep)"
                      : "var(--ink-secondary)",
                }}
              >
                {mins}m
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCustomFocusDraft(String(settings.defaultFocusMinutes));
                setEditingFocus((v) => !v);
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "var(--radius-pill)",
                fontSize: "13px",
                fontWeight: !FOCUS_PRESETS.includes(settings.defaultFocusMinutes) ? 600 : 500,
                border: !FOCUS_PRESETS.includes(settings.defaultFocusMinutes)
                  ? "1px solid var(--green-deep)"
                  : "1px solid var(--border-warm)",
                backgroundColor: !FOCUS_PRESETS.includes(settings.defaultFocusMinutes)
                  ? "var(--sage-wash)"
                  : "var(--surface-paper)",
                color: !FOCUS_PRESETS.includes(settings.defaultFocusMinutes)
                  ? "var(--green-deep)"
                  : "var(--ink-secondary)",
              }}
            >
              {!FOCUS_PRESETS.includes(settings.defaultFocusMinutes)
                ? `${settings.defaultFocusMinutes}m`
                : "Custom"}
            </button>
          </div>
          {editingFocus && (
            <form onSubmit={applyCustomFocus} style={{ display: "flex", gap: "8px", width: "100%", justifyContent: "flex-end" }}>
              <input
                className="paper-input"
                type="number"
                min={1}
                max={180}
                value={customFocusDraft}
                onChange={(e) => setCustomFocusDraft(e.target.value)}
                aria-label="Default focus minutes"
                style={{ width: "86px", padding: "5px 10px", fontSize: "13px" }}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: "5px 12px", fontSize: "13px" }}>
                Save
              </button>
            </form>
          )}
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        {/* Break length */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 className="text-h3">Break length</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Rest interval offered after a completed session.
            </p>
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
            {BREAK_PRESETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => {
                  setEditingBreak(false);
                  toggle("breakMinutes", mins);
                }}
                style={{
                  padding: "6px 12px",
                  borderRadius: "var(--radius-pill)",
                  fontSize: "13px",
                  fontWeight: settings.breakMinutes === mins ? 600 : 500,
                  border:
                    settings.breakMinutes === mins
                      ? "1px solid var(--green-deep)"
                      : "1px solid var(--border-warm)",
                  backgroundColor:
                    settings.breakMinutes === mins
                      ? "var(--sage-wash)"
                      : "var(--surface-paper)",
                  color:
                    settings.breakMinutes === mins
                      ? "var(--green-deep)"
                      : "var(--ink-secondary)",
                }}
              >
                {mins}m
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCustomBreakDraft(String(settings.breakMinutes));
                setEditingBreak((v) => !v);
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "var(--radius-pill)",
                fontSize: "13px",
                fontWeight: !BREAK_PRESETS.includes(settings.breakMinutes) ? 600 : 500,
                border: !BREAK_PRESETS.includes(settings.breakMinutes)
                  ? "1px solid var(--green-deep)"
                  : "1px solid var(--border-warm)",
                backgroundColor: !BREAK_PRESETS.includes(settings.breakMinutes)
                  ? "var(--sage-wash)"
                  : "var(--surface-paper)",
                color: !BREAK_PRESETS.includes(settings.breakMinutes)
                  ? "var(--green-deep)"
                  : "var(--ink-secondary)",
              }}
            >
              {!BREAK_PRESETS.includes(settings.breakMinutes)
                ? `${settings.breakMinutes}m`
                : "Custom"}
            </button>
          </div>
          {editingBreak && (
            <form onSubmit={applyCustomBreak} style={{ display: "flex", gap: "8px", width: "100%", justifyContent: "flex-end" }}>
              <input
                className="paper-input"
                type="number"
                min={1}
                max={30}
                value={customBreakDraft}
                onChange={(e) => setCustomBreakDraft(e.target.value)}
                aria-label="Break minutes"
                style={{ width: "86px", padding: "5px 10px", fontSize: "13px" }}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: "5px 12px", fontSize: "13px" }}>
                Save
              </button>
            </form>
          )}
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        {/* Sound */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Sound chimes</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Low-volume offline chime when focus or break finishes.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {settings.soundEnabled && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: "6px 10px", fontSize: "13px" }}
                onClick={playCompletionChime}
                title="Play sample chime"
              >
                Test
              </button>
            )}
            <button
              type="button"
              aria-pressed={settings.soundEnabled}
              className={settings.soundEnabled ? "btn btn-primary" : "btn btn-secondary"}
              style={{ padding: "7px 16px", minWidth: "72px" }}
              onClick={() => toggle("soundEnabled", !settings.soundEnabled)}
            >
              {settings.soundEnabled ? "On" : "Off"}
            </button>
          </div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        {/* Break reminder */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Desktop notifications</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Windows reminder when a focus session or break ends.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={settings.breakReminderEnabled}
            className={settings.breakReminderEnabled ? "btn btn-primary" : "btn btn-secondary"}
            style={{ padding: "7px 16px", minWidth: "72px" }}
            onClick={() => toggle("breakReminderEnabled", !settings.breakReminderEnabled)}
          >
            {settings.breakReminderEnabled ? "On" : "Off"}
          </button>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        {/* Reduced motion */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Reduce motion</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Pauses leaf sway and light shimmer (also follows Windows reduced motion).
            </p>
          </div>
          <button
            type="button"
            aria-pressed={settings.reducedMotion}
            className={settings.reducedMotion ? "btn btn-primary" : "btn btn-secondary"}
            style={{ padding: "7px 16px", minWidth: "72px" }}
            onClick={() => toggle("reducedMotion", !settings.reducedMotion)}
          >
            {settings.reducedMotion ? "On" : "Off"}
          </button>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        {/* Start with Windows */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Start with Windows</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Optional, off by default. Opens quietly when you sign in.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={settings.startWithWindows}
            className={settings.startWithWindows ? "btn btn-primary" : "btn btn-secondary"}
            style={{ padding: "7px 16px", minWidth: "72px" }}
            onClick={() => toggle("startWithWindows", !settings.startWithWindows)}
          >
            {settings.startWithWindows ? "On" : "Off"}
          </button>
        </div>
      </section>

      {/* Tray behavior clarity */}
      <section className="paper-card" style={{ padding: "16px 24px" }}>
        <h2 className="text-h3" style={{ marginBottom: "4px" }}>
          System tray &amp; background timer
        </h2>
        <p className="text-caption" style={{ margin: 0, color: "var(--ink-secondary)" }}>
          Closing the main window hides DeskGarden to the Windows system tray so your active
          timer keeps running. Right-click the tray icon and choose <strong>Quit</strong> to
          exit completely.
        </p>
      </section>

      {/* Reset all data */}
      <section
        className="paper-card"
        style={{
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div>
          <h2 className="text-h3">Reset local data</h2>
          <p className="text-caption" style={{ margin: "2px 0 0" }}>
            Erase all sessions, grown plants, unlocks, and preferences on this PC.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setConfirmResetOpen(true)}
        >
          Reset all data
        </button>
      </section>

      {/* About */}
      <section className="paper-card" style={{ padding: "16px 24px" }}>
        <h2 className="text-h3" style={{ marginBottom: "4px" }}>
          About DeskGarden
        </h2>
        <p className="text-body" style={{ margin: 0 }}>
          DeskGarden v1.0.0 — Free, offline, no account, your data stays on this PC.
        </p>
        <p className="text-caption" style={{ margin: "6px 0 0", wordBreak: "break-all" }}>
          Database: {dbPath}
        </p>
      </section>

      {/* Reset confirmation modal */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-data-title"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(58, 46, 38, 0.28)",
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
              maxWidth: "400px",
              padding: "24px",
              boxShadow: "var(--shadow-floating)",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <h2 id="reset-data-title" className="text-h2">
              Reset all local data?
            </h2>
            <p className="text-secondary" style={{ margin: 0 }}>
              This permanently deletes from this PC:
            </p>
            <ul
              className="text-caption"
              style={{ margin: 0, paddingLeft: "18px", color: "var(--ink-secondary)" }}
            >
              <li>All recorded focus sessions and streak history</li>
              <li>All grown windowsill plants and unlocked trees</li>
              <li>Your custom garden name and timer settings</li>
            </ul>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "8px" }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setConfirmResetOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-terracotta"
                disabled={resetting}
                onClick={() => void handleConfirmReset()}
              >
                {resetting ? "Resetting…" : "Yes, reset everything"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
