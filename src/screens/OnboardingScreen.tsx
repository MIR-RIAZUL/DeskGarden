import { useState } from "react";
import { SproutMark } from "../components/CustomIcons";
import { SpeciesPlateSvg } from "../trees/art/SpeciesIllustration";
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

  async function finish(useDefaults: boolean) {
    if (saving) return;
    setSaving(true);
    try {
      await onComplete(
        useDefaults ? "Sunny Sill" : gardenName.trim() || "Sunny Sill",
        useDefaults ? "mango" : starterId
      );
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
          maxWidth: "490px",
          padding: "36px 34px",
          boxShadow: "var(--shadow-paper)",
        }}
      >
        {step === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <SproutMark size={20} />
                <span className="text-caption" style={{ letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  DeskGarden
                </span>
              </div>
              <button
                type="button"
                className="btn-ghost"
                disabled={saving}
                onClick={() => void finish(true)}
                style={{ fontSize: "13px", padding: "4px 8px" }}
              >
                Skip
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "center", padding: "4px 0" }}>
              <SpeciesPlateSvg speciesId="mango" size={116} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px", textAlign: "center" }}>
              <h1 className="text-h1">A quiet garden that grows while you work.</h1>
              <p className="text-secondary" style={{ margin: 0 }}>
                Plant a seed, focus at your pace, and grow 36 real trees on your desk.
              </p>
            </div>

            <ul
              style={{
                margin: 0,
                padding: "14px 18px",
                listStyle: "none",
                backgroundColor: "var(--surface-sand)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                fontSize: "13.5px",
                color: "var(--ink-primary)",
              }}
            >
              <li>• 100% offline — everything stays on this PC</li>
              <li>• No account, no ads, no tracking</li>
              <li>• Free forever — all 36 trees included</li>
            </ul>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="text-caption">1 of 2</span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(2)}
              >
                Get started
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void finish(false);
            }}
            style={{ display: "flex", flexDirection: "column", gap: "20px" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="text-caption">2 of 2</span>
              <button
                type="button"
                className="btn-ghost"
                disabled={saving}
                onClick={() => void finish(true)}
                style={{ fontSize: "13px", padding: "4px 8px" }}
              >
                Skip
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <h1 className="text-h1">Name your garden</h1>
              <p className="text-secondary" style={{ margin: 0 }}>
                You can rename it or switch trees anytime in Collection.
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
                Pick your first tree
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {STARTER_IDS.map((id) => {
                  const tree = getTreeById(id);
                  const selected = starterId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setStarterId(id)}
                      style={{
                        textAlign: "center",
                        padding: "12px",
                        borderRadius: "var(--radius-sm)",
                        border: selected
                          ? "1.5px solid var(--green-deep)"
                          : "1px solid var(--border-warm)",
                        backgroundColor: selected ? "var(--sage-wash)" : "var(--surface-paper)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <SpeciesPlateSvg speciesId={id} size={76} />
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
                {saving ? "Planting…" : "Plant & enter garden"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
