import { useState } from "react";
import { PencilIcon } from "../components/CustomIcons";
import { NextUnlockProgress } from "../components/NextUnlockProgress";
import { SpeciesPlateSvg } from "../trees/art/SpeciesIllustration";
import { TREE_SPECIES, formatUnlockDuration } from "../trees/registry";
import type { GardenProfile, GardenStats, UnlockedTreeRecord } from "../types/garden";

interface CollectionScreenProps {
  profile: GardenProfile;
  unlockedTrees: UnlockedTreeRecord[];
  stats: GardenStats;
  onSelectSpecies: (speciesId: string) => Promise<void>;
  onRenameGarden: (name: string) => Promise<void>;
}

type FilterTab = "all" | "south-asia" | "world" | "fruit" | "flowering";

function formatUnlockedDate(epochMs: number): string {
  try {
    return new Date(epochMs).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Starter";
  }
}

export function CollectionScreen({
  profile,
  unlockedTrees,
  stats,
  onSelectSpecies,
  onRenameGarden,
}: CollectionScreenProps) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.gardenName);

  const unlockedById = new Map(unlockedTrees.map((t) => [t.speciesId, t]));
  const totalMinutes = Math.floor(stats.totalSeconds / 60);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleTrees = TREE_SPECIES.filter((tree) => {
    if (filter === "south-asia" && tree.region !== "south-asia") return false;
    if (filter === "world" && tree.region !== "world") return false;
    if (filter === "fruit" && !tree.isFruit) return false;
    if (filter === "flowering" && !tree.isFlowering) return false;

    if (normalizedQuery) {
      const hay = `${tree.name} ${tree.banglaName ?? ""} ${tree.latinName}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    await onRenameGarden(draftName);
    setEditingName(false);
  }

  return (
    <div className="screen-enter" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Header & Garden Name */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {editingName ? (
            <form onSubmit={saveName} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                className="paper-input"
                style={{ width: "240px", padding: "6px 10px" }}
                value={draftName}
                maxLength={40}
                onChange={(e) => setDraftName(e.target.value)}
                aria-label="Garden name"
                autoFocus
              />
              <button type="submit" className="btn btn-primary" style={{ padding: "7px 14px" }}>
                Save
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDraftName(profile.gardenName);
                  setEditingName(false);
                }}
              >
                Cancel
              </button>
            </form>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 className="text-h1">{profile.gardenName}</h1>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setDraftName(profile.gardenName);
                  setEditingName(true);
                }}
                aria-label="Rename garden"
                title="Rename garden"
                style={{ padding: "6px" }}
              >
                <PencilIcon size={14} />
              </button>
            </div>
          )}
          <p className="text-secondary" style={{ margin: 0 }}>
            {unlockedTrees.length} of {TREE_SPECIES.length} trees unlocked · {totalMinutes} min
            total focus
          </p>
        </div>

        <input
          className="paper-input"
          type="search"
          placeholder="Search trees…"
          aria-label="Search trees by name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: "220px", padding: "7px 12px", fontSize: "13.5px" }}
        />
      </div>

      <NextUnlockProgress totalSeconds={stats.totalSeconds} />

      {/* Warm New-User Welcome Note (when 0 sessions completed yet) */}
      {stats.totalSessions === 0 && (
        <div
          className="paper-card"
          style={{
            padding: "14px 18px",
            backgroundColor: "var(--sage-wash)",
            borderColor: "var(--sage)",
          }}
        >
          <p className="text-body" style={{ margin: 0, color: "var(--green-deep)" }}>
            Your grove begins with two starter seeds — <strong>Mango</strong> and{" "}
            <strong>Oak</strong>. Complete focus sessions to unlock all 36 trees from South Asia
            and around the world.
          </p>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }} role="tablist" aria-label="Filter trees">
        {(
          [
            { id: "all", label: `All (${TREE_SPECIES.length})` },
            { id: "south-asia", label: "Bangladesh & South Asia" },
            { id: "world", label: "World" },
            { id: "fruit", label: "Fruit" },
            { id: "flowering", label: "Flowering" },
          ] as { id: FilterTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            style={{
              padding: "6px 13px",
              borderRadius: "var(--radius-pill)",
              fontSize: "13px",
              fontWeight: filter === tab.id ? 600 : 500,
              backgroundColor: filter === tab.id ? "var(--sage-wash)" : "var(--surface-paper)",
              border:
                filter === tab.id
                  ? "1px solid var(--green-deep)"
                  : "1px solid var(--border-warm)",
              color: filter === tab.id ? "var(--green-deep)" : "var(--ink-secondary)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Empty Search Result State */}
      {visibleTrees.length === 0 ? (
        <div
          className="paper-card"
          style={{
            padding: "36px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <p className="text-secondary" style={{ margin: 0 }}>
            No trees match “{searchQuery.trim()}”.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearchQuery("");
              setFilter("all");
            }}
          >
            Show all trees
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(225px, 1fr))",
            gap: "16px",
          }}
        >
          {visibleTrees.map((tree) => {
            const unlockRecord = unlockedById.get(tree.id);
            const isUnlocked = Boolean(unlockRecord);
            const isActive = profile.activeSpeciesId === tree.id;
            const remainingMins = Math.max(0, tree.unlockMinutes - totalMinutes);
            const progressPct =
              tree.unlockMinutes <= 0
                ? 100
                : Math.min(100, Math.round((totalMinutes / tree.unlockMinutes) * 100));

            return (
              <article
                key={tree.id}
                className="paper-card tree-card"
                style={{
                  padding: "18px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "12px",
                  backgroundColor: isUnlocked ? "var(--surface-paper)" : "#F3EEE2",
                  borderColor: isActive ? "var(--green-deep)" : "var(--border-warm)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {/* Card Top Metadata */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="text-caption">
                      {tree.region === "south-asia" ? "South Asia" : "World"}
                    </span>
                    {isActive && (
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          padding: "2px 9px",
                          borderRadius: "var(--radius-pill)",
                          backgroundColor: "var(--sage-wash)",
                          color: "var(--green-deep)",
                        }}
                      >
                        Growing next
                      </span>
                    )}
                  </div>

                  {/* Botanical SVG Illustration (Unboxed paper specimen plate) */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      padding: "6px 0 8px",
                      borderBottom: "1px solid var(--border-warm)",
                    }}
                  >
                    <SpeciesPlateSvg
                      speciesId={tree.id}
                      silhouetteOnly={!isUnlocked}
                      size={128}
                    />
                  </div>

                  {/* Species Name & Latin */}
                  <div>
                    <h2 className="text-h2" style={{ fontSize: "18px" }}>
                      {tree.name}
                      {isUnlocked && tree.banglaName ? (
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            fontSize: "13px",
                            fontWeight: 500,
                            color: "var(--ink-secondary)",
                            marginLeft: "6px",
                          }}
                        >
                          ({tree.banglaName})
                        </span>
                      ) : null}
                    </h2>
                    <span className="text-caption" style={{ fontStyle: "italic" }}>
                      {tree.latinName}
                    </span>
                  </div>

                  {/* Unlocked Details or Locked Requirement */}
                  {isUnlocked && unlockRecord ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span className="text-caption">
                        Unlocked {formatUnlockedDate(unlockRecord.unlockedAt)} ·{" "}
                        {unlockRecord.timesCompleted === 0
                          ? "Not grown yet"
                          : `Grown ${unlockRecord.timesCompleted} ${
                              unlockRecord.timesCompleted === 1 ? "time" : "times"
                            }`}
                      </span>
                      <p
                        className="text-caption"
                        style={{ margin: 0, color: "var(--ink-secondary)" }}
                      >
                        {tree.fact}
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span className="text-caption" style={{ color: "var(--ink-secondary)" }}>
                        {formatUnlockDuration(tree.unlockMinutes)}
                      </span>
                      <div
                        style={{
                          height: "4px",
                          borderRadius: "999px",
                          backgroundColor: "var(--surface-sand)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${progressPct}%`,
                            height: "100%",
                            backgroundColor: "var(--sage)",
                          }}
                        />
                      </div>
                      <span className="text-caption">
                        {remainingMins} min left to unlock
                      </span>
                    </div>
                  )}
                </div>

                {isUnlocked && (
                  <div style={{ paddingTop: "8px", borderTop: "1px solid var(--border-warm)" }}>
                    <button
                      type="button"
                      className={isActive ? "btn btn-secondary" : "btn btn-primary"}
                      style={{ width: "100%", padding: "7px 12px", fontSize: "13px" }}
                      disabled={isActive}
                      onClick={() => onSelectSpecies(tree.id)}
                    >
                      {isActive ? "Selected to grow" : "Grow next"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
