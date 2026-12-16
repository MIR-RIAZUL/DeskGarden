import { useState } from "react";
import { SproutMark } from "../components/CustomIcons";
import { getTreeById } from "../trees/registry";

interface OnboardingScreenProps {
  initialGardenName: string;
  onComplete: (gardenName: string, starterSpeciesId: string) => Promise<void>;
}

const STARTER_IDS = ["mango", "oak"] as const;

export function OnboardingScreen({
  initialGardenName,
  onComplete,
}: OnboardingScreenProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [gardenName, setGardenName] = useState(initialGardenName || "Sunny Sill");
  const [starterId, setStarterId] = useState<"mango" | "oak">("mango");
  const [saving, setSaving] = useState(false);

  async function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await onComplete(gardenName.trim() || "Sunny Sill", starterId);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px",
        backgroundColor: "var(--bg-cream)",
      }}
    >
      <section
        className="paper-card screen-enter"
        style={{
          width: "100%",
          maxWidth: "480px",
          padding: "40px 36px",
          boxShadow: "var(--shadow-paper)",
        }}
      >
        {step === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <SproutMark size={26} />
              <span className="text-caption" style={{ letterSpacing: "0.04em", textTransform: "uppercase" }}>
                DeskGarden
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h1 className="text-h1">A quiet garden that grows while you work.</h1>
              <p className="text-secondary" style={{ margin: 0 }}>
                Plant a seed, start a focus session, and watch real tree species grow on your desk.
              </p>
            </div>

            <ul
              style={{
                margin: 0,
                padding: "16px 18px",
                listStyle: "none",
                backgroundColor: "var(--surface-sand)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "13.5px",
                color: "var(--ink-primary)",
              }}
            >
              <li>• 100% offline — everything stays on your PC</li>
              <li>• No accounts, no ads, no tracking</li>
              <li>• Free forever — all 36 trees included</li>
            </ul>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="text-caption">Step 1 of 2</span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(2)}
              >
                Continue
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleFinish}
            style={{ display: "flex", flexDirection: "column", gap: "22px" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <h1 className="text-h1">Name your desk garden</h1>
              <p className="text-secondary" style={{ margin: 0 }}>
                You can rename it or switch trees anytime.
              </p>
            </div>

            <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--ink-secondary)" }}>
                Garden name
              </span>
              <input
                className="paper-input"
                type="text"
                maxLength={40}
                value={gardenName}
                onChange={(e) => setGardenName(e.target.value)}
                placeholder="Sunny Sill"
                autoFocus
              />
            </label>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--ink-secondary)" }}>
                Choose your first seed
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {STARTER_IDS.map((id) => {
                  const tree = getTreeById(id);
                  const selected = starterId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setStarterId(id)}
                      style={{
                        textAlign: "left",
                        padding: "14px",
                        borderRadius: "var(--radius-sm)",
                        border: selected
                          ? "1.5px solid var(--green-deep)"
                          : "1px solid var(--border-warm)",
                        backgroundColor: selected ? "var(--sage-wash)" : "var(--surface-paper)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                      }}
                    >
                      <span
                        className="font-display"
                        style={{ fontSize: "16px", fontWeight: 500, color: "var(--ink-primary)" }}
                      >
                        {tree.name}
                      </span>
                      <span className="text-caption" style={{ fontStyle: "italic" }}>
                        {tree.latinName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setStep(1)}
              >
                Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Planting…" : "Enter your garden"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
