import type { AppSettings } from "../types/garden";

interface SettingsScreenProps {
  settings: AppSettings;
  dbPath: string;
  onUpdateSettings: (next: AppSettings) => Promise<void>;
}

const BREAK_PRESETS = [5, 10, 15];

export function SettingsScreen({
  settings,
  dbPath,
  onUpdateSettings,
}: SettingsScreenProps) {
  function toggle<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    void onUpdateSettings({ ...settings, [key]: value });
  }

  return (
    <div
      className="screen-enter"
      style={{
        width: "100%",
        maxWidth: "560px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <div>
        <h1 className="text-h1">Settings</h1>
        <p className="text-secondary" style={{ margin: "4px 0 0" }}>
          Simple preferences, saved locally.
        </p>
      </div>

      <section className="paper-card" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Sound chimes</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Soft wooden chime when focus or break finishes.
            </p>
          </div>
          <button
            type="button"
            className={settings.soundEnabled ? "btn btn-primary" : "btn btn-secondary"}
            style={{ padding: "7px 16px", minWidth: "72px" }}
            onClick={() => toggle("soundEnabled", !settings.soundEnabled)}
          >
            {settings.soundEnabled ? "On" : "Off"}
          </button>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <div>
            <h2 className="text-h3">Break length</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Rest interval offered after a completed session.
            </p>
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {BREAK_PRESETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => toggle("breakMinutes", mins)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "var(--radius-pill)",
                  fontSize: "13px",
                  fontWeight: 500,
                  border: "1px solid var(--border-warm)",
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
          </div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Break reminder</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Gentle Windows notification when it is time to step away.
            </p>
          </div>
          <button
            type="button"
            className={settings.breakReminderEnabled ? "btn btn-primary" : "btn btn-secondary"}
            style={{ padding: "7px 16px", minWidth: "72px" }}
            onClick={() => toggle("breakReminderEnabled", !settings.breakReminderEnabled)}
          >
            {settings.breakReminderEnabled ? "On" : "Off"}
          </button>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border-warm)", margin: 0 }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <div>
            <h2 className="text-h3">Start with Windows</h2>
            <p className="text-caption" style={{ margin: "2px 0 0" }}>
              Optional, off by default. Opens quietly when you sign in.
            </p>
          </div>
          <button
            type="button"
            className={settings.startWithWindows ? "btn btn-primary" : "btn btn-secondary"}
            style={{ padding: "7px 16px", minWidth: "72px" }}
            onClick={() => toggle("startWithWindows", !settings.startWithWindows)}
          >
            {settings.startWithWindows ? "On" : "Off"}
          </button>
        </div>
      </section>

      <section className="paper-card" style={{ padding: "16px 24px" }}>
        <p className="text-caption" style={{ margin: 0 }}>
          DeskGarden v1.0 · Free forever, offline, no account, no tracking.
        </p>
        <p className="text-caption" style={{ margin: "4px 0 0", wordBreak: "break-all" }}>
          Local database: {dbPath}
        </p>
      </section>
    </div>
  );
}
