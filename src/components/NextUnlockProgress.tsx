import { nextUnlock } from "../state/edgeFeatures";

export function NextUnlockProgress({ totalSeconds, compact = false }: { totalSeconds: number; compact?: boolean }) {
  const next = nextUnlock(totalSeconds);
  if (!next) {
    return (
      <p className="text-caption" style={{ margin: 0, color: "var(--green-deep)", fontWeight: 600 }}>
        All 36 trees unlocked — your grove is complete.
      </p>
    );
  }
  return (
    <div className="next-unlock" aria-label={`Next tree to unlock: ${next.tree.name}, ${next.remainingMinutes} focus minutes away`}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "12.5px" }}>
        <span style={{ color: "var(--ink-secondary)" }}>
          Next tree: <strong style={{ color: "var(--green-deep)" }}>{next.tree.name}</strong>
          {next.tree.banglaName ? ` (${next.tree.banglaName})` : ""}
        </span>
        <span style={{ color: "var(--ink-secondary)", whiteSpace: "nowrap" }}>{next.remainingMinutes} min of focus away</span>
      </div>
      <div className="progress-track" role="progressbar" aria-valuenow={next.progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next tree">
        <div className="progress-fill" style={{ width: `${next.progressPct}%` }} />
      </div>
      {!compact && <span className="text-caption">Unlocked purely by focusing — never by paying.</span>}
    </div>
  );
}
